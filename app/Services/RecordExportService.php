<?php
// app/Services/RecordExportService.php
// VERSION: 4.0 - PDF WITHOUT DomPDF (using HTML)

namespace App\Services;

use App\Models\Record;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Response;

class RecordExportService
{
    /**
     * Export records to CSV
     */
    public function exportToCsv(Collection $records): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        $filename = 'transactions_' . date('Y-m-d_His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            'Cache-Control' => 'max-age=0',
        ];

        $callback = function() use ($records) {
            $file = fopen('php://output', 'w');

            // UTF-8 BOM for proper encoding
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            // Header row
            fputcsv($file, [
                'ID',
                'Type',
                'Amount',
                'Account',
                'To Account',
                'Category',
                'Subcategory',
                'Date',
                'Time',
                'Status',
                'Payment Method',
                'Reference Number',
                'Transfer Fee',
                'Note',
                'Tags',
            ]);

            // Data rows
            foreach ($records as $record) {
                fputcsv($file, [
                    $record->id,
                    ucfirst($record->type),
                    number_format($record->amount, 2, '.', ''),
                    $record->account->name ?? 'N/A',
                    $record->toAccount->name ?? 'N/A',
                    $record->category->name ?? 'N/A',
                    $record->subcategory->name ?? 'N/A',
                    $record->transaction_date,
                    $record->transaction_time ?? '00:00:00',
                    ucfirst($record->status),
                    $record->payment_method ? ucfirst(str_replace('_', ' ', $record->payment_method)) : 'N/A',
                    $record->reference_number ?? 'N/A',
                    $record->transfer_fee ? number_format($record->transfer_fee, 2, '.', '') : '0.00',
                    $record->note ?? '',
                    $record->tags->pluck('name')->implode(', '),
                ]);
            }

            fclose($file);
        };

        return Response::stream($callback, 200, $headers);
    }

    /**
     * Export records to Excel (XLSX format using HTML table)
     */
    public function exportToExcel(Collection $records): \Symfony\Component\HttpFoundation\Response
    {
        $filename = 'transactions_' . date('Y-m-d_His') . '.xls';

        $html = $this->generateExcelHtml($records);

        $headers = [
            'Content-Type' => 'application/vnd.ms-excel; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            'Cache-Control' => 'max-age=0',
            'Pragma' => 'public',
        ];

        return Response::make($html, 200, $headers);
    }

    /**
     * ✅ FIXED: Export records to PDF (HTML format - browser converts to PDF)
     */
    public function exportToPdf(Collection $records): \Symfony\Component\HttpFoundation\Response
    {
        $filename = 'transactions_' . date('Y-m-d_His') . '.html';

        $html = $this->generatePdfHtml($records);

        $headers = [
            'Content-Type' => 'text/html; charset=UTF-8',
            'Content-Disposition' => 'inline; filename="' . $filename . '"',
            'Cache-Control' => 'max-age=0',
        ];

        return Response::make($html, 200, $headers);
    }

    /**
     * Generate HTML for Excel
     */
    private function generateExcelHtml(Collection $records): string
    {
        $html = '<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta charset="UTF-8">
    <meta name="ProgId" content="Excel.Sheet">
    <meta name="Generator" content="Microsoft Excel 15">
    <style>
        table {
            border-collapse: collapse;
            width: 100%;
        }
        th {
            background-color: #4CAF50;
            color: white;
            font-weight: bold;
            padding: 10px;
            border: 1px solid #ddd;
        }
        td {
            padding: 8px;
            border: 1px solid #ddd;
        }
        .income { color: #4CAF50; font-weight: bold; }
        .expense { color: #f44336; font-weight: bold; }
        .transfer { color: #2196F3; font-weight: bold; }
    </style>
</head>
<body>
    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Amount (৳)</th>
                <th>Account</th>
                <th>To Account</th>
                <th>Category</th>
                <th>Subcategory</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Payment Method</th>
                <th>Reference</th>
                <th>Fee (৳)</th>
                <th>Note</th>
                <th>Tags</th>
            </tr>
        </thead>
        <tbody>';

        foreach ($records as $record) {
            $typeClass = $record->type;
            $html .= '<tr>
                <td>' . $record->id . '</td>
                <td class="' . $typeClass . '">' . ucfirst($record->type) . '</td>
                <td style="text-align: right;">' . number_format($record->amount, 2) . '</td>
                <td>' . ($record->account->name ?? 'N/A') . '</td>
                <td>' . ($record->toAccount->name ?? 'N/A') . '</td>
                <td>' . ($record->category->name ?? 'N/A') . '</td>
                <td>' . ($record->subcategory->name ?? 'N/A') . '</td>
                <td>' . date('Y-m-d', strtotime($record->transaction_date)) . '</td>
                <td>' . ($record->transaction_time ?? '00:00:00') . '</td>
                <td>' . ucfirst($record->status) . '</td>
                <td>' . ($record->payment_method ? ucfirst(str_replace('_', ' ', $record->payment_method)) : 'N/A') . '</td>
                <td>' . ($record->reference_number ?? 'N/A') . '</td>
                <td style="text-align: right;">' . ($record->transfer_fee ? number_format($record->transfer_fee, 2) : '0.00') . '</td>
                <td>' . ($record->note ?? '') . '</td>
                <td>' . $record->tags->pluck('name')->implode(', ') . '</td>
            </tr>';
        }

        $html .= '
        </tbody>
    </table>
</body>
</html>';

        return $html;
    }

    /**
     * Generate HTML for PDF (with auto-print script)
     */
    private function generatePdfHtml(Collection $records): string
    {
        $totalIncome = $records->where('type', 'income')->sum('amount');
        $totalExpense = $records->where('type', 'expense')->sum('amount');
        $totalTransfer = $records->where('type', 'transfer')->sum('amount');
        $netBalance = $totalIncome - $totalExpense;

        $html = '<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Transaction Report - ' . date('Y-m-d') . '</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            padding: 20px;
            color: #333;
            background: #fff;
            line-height: 1.6;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #4CAF50;
        }
        .header h1 {
            color: #4CAF50;
            font-size: 32px;
            margin-bottom: 10px;
            font-weight: 700;
        }
        .header p {
            color: #666;
            font-size: 14px;
            margin: 5px 0;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin-bottom: 30px;
            background: #f5f5f5;
            padding: 20px;
            border-radius: 8px;
        }
        .summary-item {
            text-align: center;
            padding: 15px;
            background: white;
            border-radius: 6px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .summary-item .label {
            font-size: 11px;
            color: #666;
            text-transform: uppercase;
            display: block;
            margin-bottom: 8px;
            font-weight: 600;
            letter-spacing: 0.5px;
        }
        .summary-item .value {
            font-size: 24px;
            font-weight: bold;
            display: block;
        }
        .income { color: #4CAF50; }
        .expense { color: #f44336; }
        .transfer { color: #2196F3; }
        .neutral { color: #333; }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            background: white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        thead {
            background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
        }
        th {
            color: white;
            padding: 12px 10px;
            text-align: left;
            font-weight: 600;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        td {
            padding: 12px 10px;
            border-bottom: 1px solid #e0e0e0;
            font-size: 13px;
        }
        tr:nth-child(even) {
            background: #f9f9f9;
        }
        tr:hover {
            background: #f5f5f5;
        }
        .type-badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
        }
        .type-income {
            background: #e8f5e9;
            color: #4CAF50;
        }
        .type-expense {
            background: #ffebee;
            color: #f44336;
        }
        .type-transfer {
            background: #e3f2fd;
            color: #2196F3;
        }
        .footer {
            margin-top: 40px;
            text-align: center;
            color: #666;
            font-size: 11px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
        }
        .no-print {
            text-align: center;
            margin: 30px 0;
            padding: 20px;
            background: #f0f0f0;
            border-radius: 8px;
        }
        .print-button {
            padding: 12px 30px;
            background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 16px;
            font-weight: 600;
            box-shadow: 0 4px 6px rgba(76, 175, 80, 0.3);
            transition: all 0.3s ease;
        }
        .print-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 12px rgba(76, 175, 80, 0.4);
        }
        .print-button:active {
            transform: translateY(0);
        }
        @media print {
            body {
                margin: 0;
                padding: 10mm;
            }
            .no-print {
                display: none !important;
            }
            .summary {
                break-inside: avoid;
            }
            table {
                page-break-inside: auto;
            }
            tr {
                page-break-inside: avoid;
                page-break-after: auto;
            }
            thead {
                display: table-header-group;
            }
            @page {
                size: A4;
                margin: 10mm;
            }
        }
        @media (max-width: 768px) {
            .summary {
                grid-template-columns: repeat(2, 1fr);
            }
            table {
                font-size: 11px;
            }
            th, td {
                padding: 8px 5px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 Transaction Report</h1>
            <p>Generated on ' . date('F d, Y \a\t H:i:s') . '</p>
            <p>Total Records: <strong>' . $records->count() . '</strong></p>
        </div>

        <div class="summary">
            <div class="summary-item">
                <span class="label">Total Income</span>
                <span class="value income">৳' . number_format($totalIncome, 2) . '</span>
            </div>
            <div class="summary-item">
                <span class="label">Total Expense</span>
                <span class="value expense">৳' . number_format($totalExpense, 2) . '</span>
            </div>
            <div class="summary-item">
                <span class="label">Total Transfer</span>
                <span class="value transfer">৳' . number_format($totalTransfer, 2) . '</span>
            </div>
            <div class="summary-item">
                <span class="label">Net Balance</span>
                <span class="value neutral">৳' . number_format($netBalance, 2) . '</span>
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th style="width: 90px;">Date</th>
                    <th style="width: 80px;">Type</th>
                    <th style="width: 140px;">Category</th>
                    <th style="width: 120px;">Account</th>
                    <th style="width: 100px;">Amount</th>
                    <th style="width: 80px;">Status</th>
                    <th style="width: 120px;">Payment</th>
                    <th>Note</th>
                </tr>
            </thead>
            <tbody>';

        foreach ($records as $record) {
            $typeClass = 'type-' . $record->type;
            $amountClass = $record->type;

            $html .= '<tr>
                <td style="font-weight: 500;">' . date('M d, Y', strtotime($record->transaction_date)) . '</td>
                <td><span class="type-badge ' . $typeClass . '">' . ucfirst($record->type) . '</span></td>
                <td>' . ($record->category->name ?? 'N/A') . '</td>
                <td>' . ($record->account->name ?? 'N/A') . '</td>
                <td class="' . $amountClass . '" style="text-align: right; font-weight: 700;">৳' . number_format($record->amount, 2) . '</td>
                <td>' . ucfirst($record->status) . '</td>
                <td>' . ($record->payment_method ? ucfirst(str_replace('_', ' ', $record->payment_method)) : 'N/A') . '</td>
                <td style="color: #666;">' . ($record->note ? (strlen($record->note) > 50 ? substr($record->note, 0, 50) . '...' : $record->note) : '-') . '</td>
            </tr>';
        }

        $html .= '
            </tbody>
        </table>

        <div class="footer">
            <p><strong>This is a computer-generated report.</strong> No signature required.</p>
            <p style="margin-top: 5px;">&copy; ' . date('Y') . ' Wallet App. All rights reserved.</p>
        </div>

        <div class="no-print">
            <button onclick="window.print()" class="print-button">
                🖨️ Print / Save as PDF
            </button>
            <p style="margin-top: 15px; font-size: 13px; color: #666;">
                Click the button above or press <strong>Ctrl+P</strong> to print or save as PDF
            </p>
        </div>
    </div>
</body>
</html>';

        return $html;
    }
}
