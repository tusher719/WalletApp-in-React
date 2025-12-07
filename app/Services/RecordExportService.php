<?php

namespace App\Services;

use Illuminate\Support\Collection;

class RecordExportService
{
    /**
     * Export records as CSV
     */
    public function exportCsv(Collection $records, string $filename)
    {
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}.csv\"",
        ];

        $callback = function() use ($records) {
            $file = fopen('php://output', 'w');

            // CSV Headers
            fputcsv($file, [
                'Date', 'Type', 'Amount', 'Account', 'To Account',
                'Category', 'Subcategory', 'Payment Method', 'Reference',
                'Note', 'Tags', 'Status',
            ]);

            // CSV Data
            foreach ($records as $record) {
                fputcsv($file, [
                    $record->transaction_date,
                    ucfirst($record->type),
                    $record->amount,
                    $record->account?->name ?? '',
                    $record->toAccount?->name ?? '',
                    $record->category?->name ?? '',
                    $record->subcategory?->name ?? '',
                    $record->payment_method ?? '',
                    $record->reference_number ?? '',
                    $record->note ?? '',
                    $record->tags->pluck('name')->join(', '),
                    ucfirst($record->status),
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Export records as Excel
     */
    public function exportExcel(Collection $records, string $filename)
    {
        $headers = [
            'Content-Type' => 'application/vnd.ms-excel',
            'Content-Disposition' => "attachment; filename=\"{$filename}.xls\"",
        ];

        $callback = function() use ($records) {
            $file = fopen('php://output', 'w');

            // Excel-friendly CSV with BOM for UTF-8
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            // Headers
            fputcsv($file, [
                'Date', 'Type', 'Amount', 'Account', 'To Account',
                'Category', 'Subcategory', 'Payment Method', 'Reference',
                'Note', 'Tags', 'Status',
            ], "\t");

            // Data
            foreach ($records as $record) {
                fputcsv($file, [
                    $record->transaction_date,
                    ucfirst($record->type),
                    number_format($record->amount, 2, '.', ''),
                    $record->account?->name ?? '',
                    $record->toAccount?->name ?? '',
                    $record->category?->name ?? '',
                    $record->subcategory?->name ?? '',
                    $record->payment_method ?? '',
                    $record->reference_number ?? '',
                    $record->note ?? '',
                    $record->tags->pluck('name')->join(', '),
                    ucfirst($record->status),
                ], "\t");
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Export records as PDF (HTML format)
     */
    public function exportPdf(Collection $records, string $filename)
    {
        $totalIncome = $records->where('type', 'income')->sum('amount');
        $totalExpense = $records->where('type', 'expense')->sum('amount');
        $totalTransfers = $records->where('type', 'transfer')->count();
        $netBalance = $totalIncome - $totalExpense;

        $html = $this->generatePdfHtml($records, $totalIncome, $totalExpense, $totalTransfers, $netBalance);

        return response($html, 200)
            ->header('Content-Type', 'text/html')
            ->header('Content-Disposition', "inline; filename=\"{$filename}.html\"");
    }

    /**
     * Generate PDF HTML content
     */
    private function generatePdfHtml(Collection $records, float $income, float $expense, int $transfers, float $net): string
    {
        $rows = '';
        foreach ($records as $record) {
            $typeClass = 'type-' . $record->type;
            $rows .= sprintf(
                '<tr>
                    <td>%s</td>
                    <td class="%s">%s</td>
                    <td>৳%s</td>
                    <td>%s</td>
                    <td>%s</td>
                    <td>%s</td>
                    <td>%s</td>
                </tr>',
                \Carbon\Carbon::parse($record->transaction_date)->format('M d, Y'),
                $typeClass,
                ucfirst($record->type),
                number_format($record->amount, 2),
                $record->account?->name ?? '',
                $record->category?->name ?? '',
                substr($record->note ?? '', 0, 30),
                ucfirst($record->status)
            );
        }

        return sprintf('
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body { font-family: Arial, sans-serif; font-size: 12px; }
                .header { text-align: center; margin-bottom: 30px; }
                .header h1 { margin: 0; color: #333; }
                .header p { margin: 5px 0; color: #666; }
                .summary { margin-bottom: 20px; background: #f5f5f5; padding: 15px; border-radius: 5px; }
                .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; }
                .summary-item { text-align: center; }
                .summary-item .label { color: #666; font-size: 11px; }
                .summary-item .value { font-size: 18px; font-weight: bold; color: #333; margin-top: 5px; }
                .income { color: #10b981; }
                .expense { color: #ef4444; }
                .net { color: #3b82f6; }
                table { width: 100%%; border-collapse: collapse; margin-top: 20px; }
                th { background: #333; color: white; padding: 10px; text-align: left; font-weight: 600; }
                td { padding: 8px; border-bottom: 1px solid #ddd; }
                tr:hover { background: #f9f9f9; }
                .type-income { color: #10b981; font-weight: 600; }
                .type-expense { color: #ef4444; font-weight: 600; }
                .type-transfer { color: #3b82f6; font-weight: 600; }
                .footer { margin-top: 30px; text-align: center; color: #999; font-size: 10px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Transaction Report</h1>
                <p>Generated on %s</p>
                <p>Total Records: %d</p>
            </div>

            <div class="summary">
                <div class="summary-grid">
                    <div class="summary-item">
                        <div class="label">Total Income</div>
                        <div class="value income">৳%s</div>
                    </div>
                    <div class="summary-item">
                        <div class="label">Total Expense</div>
                        <div class="value expense">৳%s</div>
                    </div>
                    <div class="summary-item">
                        <div class="label">Net Balance</div>
                        <div class="value net">৳%s</div>
                    </div>
                    <div class="summary-item">
                        <div class="label">Transfers</div>
                        <div class="value">%d</div>
                    </div>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Account</th>
                        <th>Category</th>
                        <th>Note</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>%s</tbody>
            </table>

            <div class="footer">
                <p>This is a computer-generated report. No signature required.</p>
            </div>
        </body>
        </html>',
            now()->format('F d, Y \a\t H:i A'),
            $records->count(),
            number_format($income, 2),
            number_format($expense, 2),
            number_format($net, 2),
            $transfers,
            $rows
        );
    }
}
