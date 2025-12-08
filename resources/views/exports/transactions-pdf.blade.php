<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Transaction Report</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 10pt;
            color: #333;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 3px solid #4CAF50;
        }
        .header h1 {
            color: #4CAF50;
            font-size: 24pt;
            margin-bottom: 5px;
        }
        .header p {
            color: #666;
            font-size: 9pt;
            margin: 3px 0;
        }
        .summary {
            width: 100%;
            margin-bottom: 20px;
            background: #f5f5f5;
            padding: 12px;
            border-radius: 5px;
        }
        .summary table {
            width: 100%;
            border: none;
        }
        .summary td {
            text-align: center;
            padding: 8px;
            border: none;
        }
        .summary .label {
            font-size: 8pt;
            color: #666;
            text-transform: uppercase;
            display: block;
            margin-bottom: 5px;
        }
        .summary .value {
            font-size: 16pt;
            font-weight: bold;
        }
        .income { color: #4CAF50; }
        .expense { color: #f44336; }
        .transfer { color: #2196F3; }
        table.data-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }
        table.data-table th {
            background: #4CAF50;
            color: white;
            padding: 8px 5px;
            text-align: left;
            font-weight: bold;
            font-size: 9pt;
            border: 1px solid #45a049;
        }
        table.data-table td {
            padding: 6px 5px;
            border: 1px solid #ddd;
            font-size: 8pt;
        }
        table.data-table tr:nth-child(even) {
            background: #f9f9f9;
        }
        .footer {
            margin-top: 20px;
            text-align: center;
            color: #666;
            font-size: 8pt;
            padding-top: 15px;
            border-top: 1px solid #ddd;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Transaction Report</h1>
        <p>Generated on {{ $generatedAt }}</p>
        <p>Total Records: {{ $totalRecords }}</p>
    </div>

    <div class="summary">
        <table>
            <tr>
                <td>
                    <span class="label">Total Income</span>
                    <span class="value income">৳{{ number_format($totalIncome, 2) }}</span>
                </td>
                <td>
                    <span class="label">Total Expense</span>
                    <span class="value expense">৳{{ number_format($totalExpense, 2) }}</span>
                </td>
                <td>
                    <span class="label">Total Transfer</span>
                    <span class="value transfer">৳{{ number_format($totalTransfer, 2) }}</span>
                </td>
                <td>
                    <span class="label">Net Balance</span>
                    <span class="value">৳{{ number_format($netBalance, 2) }}</span>
                </td>
            </tr>
        </table>
    </div>

    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 8%;">Date</th>
                <th style="width: 10%;">Type</th>
                <th style="width: 15%;">Category</th>
                <th style="width: 12%;">Account</th>
                <th style="width: 10%;">Amount</th>
                <th style="width: 8%;">Status</th>
                <th style="width: 12%;">Payment</th>
                <th>Note</th>
            </tr>
        </thead>
        <tbody>
            @foreach($records as $record)
            <tr>
                <td>{{ \Carbon\Carbon::parse($record->transaction_date)->format('M d, Y') }}</td>
                <td><span class="{{ $record->type }}">{{ ucfirst($record->type) }}</span></td>
                <td>{{ $record->category->name ?? 'N/A' }}</td>
                <td>{{ $record->account->name ?? 'N/A' }}</td>
                <td class="{{ $record->type }}" style="text-align: right; font-weight: bold;">
                    ৳{{ number_format($record->amount, 2) }}
                </td>
                <td>{{ ucfirst($record->status) }}</td>
                <td>{{ $record->payment_method ? ucfirst(str_replace('_', ' ', $record->payment_method)) : 'N/A' }}</td>
                <td>{{ $record->note ? (strlen($record->note) > 40 ? substr($record->note, 0, 40) . '...' : $record->note) : '-' }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        <p>This is a computer-generated report. No signature required.</p>
        <p>&copy; {{ date('Y') }} Wallet App. All rights reserved.</p>
    </div>
</body>
</html>
