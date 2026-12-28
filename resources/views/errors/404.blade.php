<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>404 - Page Not Found | WalletApp</title>
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700" rel="stylesheet" />
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Instrument Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #0a0a0a;
            color: #ffffff;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            padding: 2rem;
            text-align: center;
        }
        .badge {
            background: rgba(16, 185, 129, 0.1);
            border: 1px solid rgba(16, 185, 129, 0.3);
            color: #34d399;
            padding: 0.5rem 1.5rem;
            border-radius: 1rem;
            font-size: 3rem;
            font-weight: 800;
            margin-bottom: 1.5rem;
            display: inline-block;
            letter-spacing: -2px;
        }
        h1 { font-size: 2rem; font-weight: 700; margin-bottom: 0.75rem; }
        p { color: #a3a3a3; max-width: 480px; font-size: 0.95rem; line-height: 1.6; margin-bottom: 2rem; }
        .btn-group { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; }
        .btn {
            background: #10b981;
            color: #ffffff;
            padding: 0.75rem 1.5rem;
            border-radius: 0.75rem;
            text-decoration: none;
            font-weight: 600;
            font-size: 0.875rem;
            transition: all 0.2s ease;
        }
        .btn:hover { background: #059669; transform: translateY(-2px); }
        .btn-secondary {
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
        .btn-secondary:hover { background: rgba(255, 255, 255, 0.15); }
    </style>
</head>
<body>
    <div class="badge">404</div>
    <h1>Lost in Financial Space?</h1>
    <p>The page or ledger you requested doesn't exist or was relocated. Your financial records and balance remain safe and intact.</p>
    <div class="btn-group">
        <a href="/dashboard" class="btn">Go to Dashboard</a>
        <a href="/" class="btn btn-secondary">Back to Homepage</a>
    </div>
</body>
</html>
