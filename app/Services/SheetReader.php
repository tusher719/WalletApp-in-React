<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use RuntimeException;
use XMLReader;
use ZipArchive;

/**
 * Reads a CSV file, or the first sheet of an Excel file (.xlsx), as rows of text.
 * Dates of Excel become "2026-12-23" or "2026-12-23 14:30:00".
 */
class SheetReader
{
    public const MAX_ROWS = 2000;

    private const MAX_COLUMNS = 60;

    /** An .xlsx is a ZIP: a small file can hold far more than it seems. */
    private const MAX_UNPACKED = 60 * 1024 * 1024;

    /** @return array<int, string[]> */
    public function read(UploadedFile $file): array
    {
        $start = (string) file_get_contents($file->getRealPath(), length: 8);
        $rows = match (true) {
            str_starts_with($start, "PK\x03\x04") => $this->xlsx($file->getRealPath()),
            str_starts_with($start, "\xD0\xCF\x11\xE0") => throw new RuntimeException('This is an old Excel file (.xls). Save it as .xlsx or CSV first.'),
            default => $this->csv((string) file_get_contents($file->getRealPath())),
        };

        // Empty lines, and lines with remarks such as those above an export of this app.
        $rows = array_values(array_filter($rows, fn ($row) => implode('', $row) !== '' && ! str_starts_with($row[0] ?? '', '#')));
        if (! $rows) {
            throw new RuntimeException('There is nothing in this file.');
        }
        if (count($rows) > self::MAX_ROWS + 1) {
            throw new RuntimeException('This file has more than '.number_format(self::MAX_ROWS).' rows. Split it into smaller files.');
        }
        $width = min(self::MAX_COLUMNS, max(array_map('count', $rows)));

        return array_map(fn ($row) => array_slice(array_pad($row, $width, ''), 0, $width), $rows);
    }

    private function csv(string $text): array
    {
        $text = match (true) {
            str_starts_with($text, "\xFF\xFE") => mb_convert_encoding(substr($text, 2), 'UTF-8', 'UTF-16LE'),
            str_starts_with($text, "\xFE\xFF") => mb_convert_encoding(substr($text, 2), 'UTF-8', 'UTF-16BE'),
            str_starts_with($text, "\xEF\xBB\xBF") => substr($text, 3),
            mb_check_encoding($text, 'UTF-8') => $text,
            default => mb_convert_encoding($text, 'UTF-8', 'Windows-1252'),
        };
        if (str_contains($text, "\0")) {
            throw new RuntimeException('This is not a CSV or Excel file.');
        }

        // The separator is the one that gives the most columns, in most of the first lines.
        $lines = array_slice(array_filter(preg_split('/\r\n|\r|\n/', substr($text, 0, 20000)), fn ($line) => trim($line) !== '' && ! str_starts_with(ltrim($line, '"'), '#')), 0, 10);
        $score = fn (string $separator) => collect($lines)->map(fn ($line) => count(str_getcsv($line, $separator, '"', '')))->median();
        $separator = collect([',', ';', "\t", '|'])->sortByDesc($score)->first();

        $stream = fopen('php://temp', 'r+');
        fwrite($stream, preg_replace('/\r\n|\r/', "\n", $text));
        rewind($stream);
        $rows = [];
        while (($row = fgetcsv($stream, null, $separator, '"', '')) !== false && count($rows) <= self::MAX_ROWS + 50) {
            $rows[] = array_map(fn ($cell) => trim((string) $cell), $row);
        }

        return $rows;
    }

    private function xlsx(string $path): array
    {
        $zip = new ZipArchive;
        if ($zip->open($path) !== true) {
            throw new RuntimeException('This Excel file could not be opened.');
        }
        $size = 0;
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $size += $zip->statIndex($i)['size'];
        }
        if ($size > self::MAX_UNPACKED) {
            throw new RuntimeException('This Excel file is too large. Save the sheet as CSV first.');
        }

        try {
            $sheet = $this->firstSheet($zip);
            if ($sheet === null) {
                throw new RuntimeException('This is not a CSV or Excel file.');
            }

            return $this->cells($sheet, $this->sharedTexts($zip), $this->dateStyles($zip), str_contains((string) $zip->getFromName('xl/workbook.xml'), 'date1904="1"'));
        } finally {
            $zip->close();
        }
    }

    /** The first sheet of the workbook, which need not be the file called sheet1.xml. */
    private function firstSheet(ZipArchive $zip): ?string
    {
        $book = $this->xml($zip, 'xl/workbook.xml');
        $links = $this->xml($zip, 'xl/_rels/workbook.xml.rels');
        $id = (string) ($book?->sheets->sheet[0]?->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships')['id'] ?? '');
        foreach ($links?->Relationship ?? [] as $link) {
            if ((string) $link['Id'] === $id) {
                $target = (string) $link['Target'];

                return $zip->getFromName(str_starts_with($target, '/') ? ltrim($target, '/') : "xl/{$target}") ?: null;
            }
        }

        return $zip->getFromName('xl/worksheets/sheet1.xml') ?: null;
    }

    private function sharedTexts(ZipArchive $zip): array
    {
        $texts = [];
        foreach ($this->xml($zip, 'xl/sharedStrings.xml')?->si ?? [] as $item) {
            // Text with different formats inside is cut into runs.
            $text = (string) $item->t;
            foreach ($item->r as $run) {
                $text .= $run->t;
            }
            $texts[] = $text;
        }

        return $texts;
    }

    /** The styles that show a number as a date. */
    private function dateStyles(ZipArchive $zip): array
    {
        $styles = $this->xml($zip, 'xl/styles.xml');
        $formats = [];
        foreach ($styles?->numFmts->numFmt ?? [] as $format) {
            // Without the texts in quotes and the colors, only a date still has these letters.
            $formats[(int) $format['numFmtId']] = (bool) preg_match('/[ymdh]/i', preg_replace('/"[^"]*"|\[[^\]]*\]|\\\\./', '', (string) $format['formatCode']));
        }
        $dates = [];
        $index = 0;
        foreach ($styles?->cellXfs->xf ?? [] as $style) {
            $id = (int) $style['numFmtId'];
            $dates[$index++] = $formats[$id] ?? (($id >= 14 && $id <= 22) || ($id >= 45 && $id <= 47));
        }

        return $dates;
    }

    private function cells(string $sheet, array $texts, array $dates, bool $since1904): array
    {
        $reader = XMLReader::XML($sheet, null, LIBXML_NONET);
        $rows = [];
        while ($reader->read()) {
            if ($reader->nodeType !== XMLReader::ELEMENT || $reader->localName !== 'row') {
                continue;
            }
            $row = [];
            foreach (simplexml_load_string($reader->readOuterXml(), options: LIBXML_NONET)->c ?? [] as $cell) {
                $column = $this->column((string) $cell['r'], count($row));
                if ($column >= self::MAX_COLUMNS) {
                    break;
                }
                $value = (string) $cell->v;
                $row[$column] = trim(match ((string) $cell['t']) {
                    's' => $texts[(int) $value] ?? '',
                    'inlineStr' => (string) ($cell->is->t ?? ''),
                    'str', 'b', 'e', 'd' => $value,
                    default => is_numeric($value) && ($dates[(int) $cell['s']] ?? false) ? $this->date((float) $value, $since1904) : $this->number($value),
                });
            }
            if ($row) {
                $rows[] = array_replace(array_fill(0, max(array_keys($row)) + 1, ''), $row);
            }
            if (count($rows) > self::MAX_ROWS + 50) {
                break;
            }
        }

        return $rows;
    }

    /** "C7" is column 2. */
    private function column(string $reference, int $next): int
    {
        if (! preg_match('/^[A-Z]+/', $reference, $letters)) {
            return $next;
        }

        return array_reduce(str_split($letters[0]), fn ($sum, $letter) => $sum * 26 + ord($letter) - 64, 0) - 1;
    }

    /** Excel counts days from the end of 1899. A number below 1 is only a time. */
    private function date(float $value, bool $since1904): string
    {
        if ($value < 1) {
            return gmdate('H:i:s', (int) round($value * 86400));
        }

        return preg_replace('/ 00:00:00$/', '', gmdate('Y-m-d H:i:s', (int) round(($value + ($since1904 ? 1462 : 0) - 25569) * 86400)));
    }

    /** Excel keeps 0.1 + 0.2 as 0.30000000000000004. */
    private function number(string $value): string
    {
        return is_numeric($value) && str_contains($value, '.') ? (string) round((float) $value, 6) : $value;
    }

    private function xml(ZipArchive $zip, string $name): ?\SimpleXMLElement
    {
        $text = $zip->getFromName($name);

        return $text === false ? null : (simplexml_load_string($text, options: LIBXML_NONET) ?: null);
    }
}
