<?php

/**
 * Starts the new code with the settings of the live app and shows which migrations wait. Changes nothing in the database.
 * Use: php check.php <live folder>
 */

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

[, $live] = $argv;

// Laravel shows an error but ends with 0, as if all went well. So errors are caught here.
try {
    require __DIR__.'/../vendor/autoload.php';

    $app = require __DIR__.'/../bootstrap/app.php';
    $app->useEnvironmentPath($live);
    $app->useStoragePath($live.'/storage');
    $app->useDatabasePath($live.'/database');
    $app->make(Kernel::class)->bootstrap();

    $connection = DB::connection();
    $connection->getPdo();
    $migrator = $app->make('migrator');

    if (! $migrator->repositoryExists()) {
        fwrite(STDERR, "The database has no migrations table. Is this the right database?\n");
        exit(1);
    }

    $files = array_keys($migrator->getMigrationFiles(__DIR__.'/../database/migrations'));
    $waiting = array_diff($files, $migrator->getRepository()->getRan());

    echo 'Database: '.$connection->getDriverName().', '.count($waiting)." migrations waiting\n";
    foreach ($waiting as $name) {
        echo "  - $name\n";
    }
    if ($app->hasDebugModeEnabled()) {
        echo "WARNING: APP_DEBUG is on in the live .env. Set it to false.\n";
    }
} catch (Throwable $error) {
    fwrite(STDERR, 'Check failed: '.$error->getMessage()."\n");
    exit(1);
}
