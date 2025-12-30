<?php
// app/Services/RecordExportService.php
// VERSION: 4.0 - With proper error handling

namespace App\Services;

use App\Models\Record;
use Illuminate\Support\Collection;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Response;
use Illuminate\Support\Facades\Log;

class RecordExportService
{
    /**
     * ✅ Export with try-catch
     */
    public function export(Collection $records, string $format, string $filename, array $columns = [], array $filters = [])
    {
        try {
            switch ($format) {
                case 'csv':
                    return $this->exportCsv($records, $filename, $columns, $filters);
                case 'excel':
                    return $this->exportCsv($records, str_replace('.xlsx', '.csv', $filename), $columns, $filters);
                case 'pdf':
                    return $this->exportPdf($records, $filename, $columns, $filters);
                default:
                    abort(404);
            }
        } catch (\Exception $e) {
            Log::error('Export failed: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            throw $e;
        }
    }

    /**
     * ✅ Export to CSV
     */
    private function exportCsv(Collection $records, string $filename, array $columns, array $filters)
    {
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"$filename\"",
        ];

        $callback = function() use ($records, $columns, $filters) {
            $file = fopen('php://output', 'w');

            // BOM for Excel UTF-8
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            // Filter info
            if (!empty($filters)) {
                fputcsv($file, ['# Export Information']);
                fputcsv($file, ['# Exported at: ' . now()->format('Y-m-d H:i:s')]);
                fputcsv($file, ['# Total records: ' . $records->count()]);

                if (!empty($filters['start_date']) || !empty($filters['end_date'])) {
                    $dateRange = '# Date range: ';
                    if (!empty($filters['start_date'])) $dateRange .= $filters['start_date'];
                    $dateRange .= ' to ';
                    if (!empty($filters['end_date'])) $dateRange .= $filters['end_date'];
                    fputcsv($file, [$dateRange]);
                }

                fputcsv($file, []);
            }

            // Headers
            $headerRow = $this->getHeaderRow($columns);
            fputcsv($file, $headerRow);

            // Data
            foreach ($records as $record) {
                $row = $this->getDataRow($record, $columns);
                fputcsv($file, $row);
            }

            fclose($file);
        };

        return Response::stream($callback, 200, $headers);
    }

    /**
     * ✅ Export to PDF with error handling
     */
    private function exportPdf(Collection $records, string $filename, array $columns, array $filters)
    {
        try {
            // ✅ Check if view exists
            if (!view()->exists('exports.records-pdf')) {
                throw new \Exception('PDF view template not found: resources/views/exports/records-pdf.blade.php');
            }

            // ✅ Generate PDF
            $pdf = PDF::loadView('exports.records-pdf', [
                'records' => $records,
                'columns' => $columns,
                'filters' => $filters,
                'exportDate' => now()->format('Y-m-d H:i:s'),
            ])
            ->setPaper('a4', 'landscape')
            ->setOption('isHtml5ParserEnabled', true)
            ->setOption('isRemoteEnabled', false);

            return $pdf->download($filename);

        } catch (\Exception $e) {
            Log::error('PDF Export Error: ' . $e->getMessage());
            throw new \Exception('PDF generation failed: ' . $e->getMessage());
        }
    }

    /**
     * ✅ Get header row
     */
    public function getHeaderRow(array $columns): array
    {
        $allHeaders = [
            'date' => 'Date',
            'time' => 'Time',
            'type' => 'Type',
            'category' => 'Category',
            'subcategory' => 'Subcategory',
            'account' => 'Account',
            'to_account' => 'To Account',
            'amount' => 'Amount',
            'payment_method' => 'Payment Method',
            'reference_number' => 'Reference',
            'transfer_fee' => 'Transfer Fee',
            'status' => 'Status',
            'note' => 'Note',
            'tags' => 'Tags',
        ];

        $headers = [];
        foreach ($columns as $column) {
            if (isset($allHeaders[$column])) {
                $headers[] = $allHeaders[$column];
            }
        }

        return $headers;
    }

    /**
     * ✅ Get data row
     */
    public function getDataRow(Record $record, array $columns): array
    {
        $row = [];

        foreach ($columns as $column) {
            switch ($column) {
                case 'date':
                    $row[] = $record->transaction_date;
                    break;
                case 'time':
                    $row[] = substr($record->transaction_time, 0, 5);
                    break;
                case 'type':
                    $row[] = ucfirst($record->type);
                    break;
                case 'category':
                    $row[] = $record->category->name ?? '';
                    break;
                case 'subcategory':
                    $row[] = $record->subcategory->name ?? '';
                    break;
                case 'account':
                    $row[] = $record->account->name ?? '';
                    break;
                case 'to_account':
                    $row[] = $record->toAccount->name ?? '';
                    break;
                case 'amount':
                    $row[] = number_format($record->amount, 2);
                    break;
                case 'payment_method':
                    $row[] = $record->payment_method ? ucfirst(str_replace('_', ' ', $record->payment_method)) : '';
                    break;
                case 'reference_number':
                    $row[] = $record->reference_number ?? '';
                    break;
                case 'transfer_fee':
                    $row[] = $record->transfer_fee ? number_format($record->transfer_fee, 2) : '';
                    break;
                case 'status':
                    $row[] = ucfirst($record->status);
                    break;
                case 'note':
                    $row[] = $record->note ?? '';
                    break;
                case 'tags':
                    $row[] = $record->tags->pluck('name')->implode(', ');
                    break;
            }
        }

        return $row;
    }
}
