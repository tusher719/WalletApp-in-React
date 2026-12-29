<?php

/**
 * Saves the database of the live app in a folder and keeps the last 10. Ends with an error if the copy is not complete.
 * Use: php backup.php <live folder> <backup folder>
 */

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

const KEEP = 10;

[, $live, $folder] = $argv;
umask(0077);

function stop(string $reason): never
{
    fwrite(STDERR, "Backup failed: $reason\n");
    exit(1);
}

// Laravel shows an error but ends with 0, as if all went well. So errors are caught here.
try {
    require $live.'/vendor/autoload.php';

    $app = require $live.'/bootstrap/app.php';
    $app->make(Kernel::class)->bootstrap();

    $db = DB::connection();
    $file = $folder.'/'.date('Y-m-d_His');

    if ($db->getDriverName() === 'sqlite') {
        $file .= '.sqlite';
        $db->statement('VACUUM INTO ?', [$file]);
    } elseif (in_array($db->getDriverName(), ['mysql', 'mariadb'], true)) {
        $file .= '.sql';
        $quote = fn ($value) => '"'.addcslashes((string) $value, '\\"').'"';
        $login = tempnam($folder, 'login');
        register_shutdown_function(fn () => @unlink($login));
        $lines = ['[client]'];
        foreach (['user' => 'username', 'password' => 'password', 'host' => 'host', 'port' => 'port', 'socket' => 'unix_socket'] as $option => $key) {
            if (filled($db->getConfig($key))) {
                $lines[] = $option.'='.$quote($db->getConfig($key));
            }
        }
        file_put_contents($login, implode("\n", $lines)."\n");

        // The password is in a file only this account can read, not in the command.
        $command = [getenv('DUMP') ?: 'mysqldump', '--defaults-extra-file='.$login, '--single-transaction', '--skip-lock-tables', '--no-tablespaces', '--default-character-set=utf8mb4', '--result-file='.$file, $db->getDatabaseName()];
        $process = proc_open($command, [1 => STDOUT, 2 => STDERR], $pipes);
        if ($process === false || proc_close($process) !== 0) {
            @unlink($file);
            stop('mysqldump did not finish');
        }
        if (! str_contains((string) file_get_contents($file, false, null, max(0, filesize($file) - 200)), 'Dump completed')) {
            stop('the file is not complete');
        }
    } else {
        stop('no way to back up '.$db->getDriverName());
    }

    clearstatcache();
    if (! is_file($file) || filesize($file) === 0) {
        stop('the file is empty');
    }
    echo 'Backup: '.$file.', '.number_format(filesize($file) / 1024)." KB\n";

    $saved = array_merge(glob($folder.'/*.sql'), glob($folder.'/*.sqlite'));
    sort($saved);
    foreach (array_slice($saved, 0, -KEEP) as $old) {
        unlink($old);
    }
} catch (Throwable $error) {
    fwrite(STDERR, 'Backup failed: '.$error->getMessage()."\n");
    exit(1);
}
