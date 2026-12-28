<?php
// app/Console/Commands/FreshRecords.php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\File;

class FreshRecords extends Command
{
    protected $signature = 'records:fresh';
    protected $description = 'Fresh migrate only records related tables';

    public function handle()
    {
        $this->info('🔄 Starting fresh migration for records...');

        // Disable foreign key checks
        DB::statement('SET FOREIGN_KEY_CHECKS=0');
        $this->info('✓ Foreign key checks disabled');

        // Truncate and drop tables
        $tables = ['record_tag', 'records', 'record_templates', 'record_template_tags'];

        foreach ($tables as $table) {
            if (Schema::hasTable($table)) {
                DB::table($table)->truncate();
                Schema::dropIfExists($table);
                $this->info("✓ Dropped table: {$table}");
            }
        }

        // Enable foreign key checks
        DB::statement('SET FOREIGN_KEY_CHECKS=1');
        $this->info('✓ Foreign key checks enabled');

        // Find migration files (specific order)
        $migrationsPath = database_path('migrations');

        // Must run in this order (parent tables first)
        $filePatterns = [
            '*_create_records_table.php',           // 1. Main records table
            '*_create_record_tag_table.php',        // 2. Pivot table
            '*_create_record_templates_table.php',  // 3. Templates (new)
        ];

        $files = [];
        foreach ($filePatterns as $pattern) {
            $found = File::glob($migrationsPath . '/' . $pattern);
            if (!empty($found)) {
                $files = array_merge($files, $found);
            }
        }

        if (empty($files)) {
            $this->error('❌ No migration files found!');
            return 1;
        }

        // Run migrations
        foreach ($files as $file) {
            $filename = basename($file);
            $this->info("🔄 Running: {$filename}");

            $relativePath = 'database/migrations/' . $filename;
            $this->call('migrate', ['--path' => $relativePath]);
        }

        $this->newLine();
        $this->info('✅ Records tables fresh migration completed!');
        $this->info('📊 Verifying...');

        // Verify
        $verify = [
            'records' => Schema::hasTable('records') && Schema::hasColumn('records', 'transaction_time'),
            'record_tag' => Schema::hasTable('record_tag'),
            'record_templates' => Schema::hasTable('record_templates'),
            'record_template_tags' => Schema::hasTable('record_template_tags'),
        ];

        foreach ($verify as $name => $exists) {
            if ($exists) {
                $this->info("✓ {$name}: OK");
            } else {
                $this->error("✗ {$name}: FAILED");
            }
        }

        $this->newLine();
        $this->info('🎉 All done!');

        return 0;
    }
}
