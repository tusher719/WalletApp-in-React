<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('export_logs', function (Blueprint $table) {
            // PDF Page Count
            if (!Schema::hasColumn('export_logs', 'page_count')) {
                $table->integer('page_count')
                    ->nullable()
                    ->after('record_count')
                    ->comment('Number of pages (for PDF exports)');
            }

            // Download Tracking
            if (!Schema::hasColumn('export_logs', 'download_count')) {
                $table->integer('download_count')
                    ->default(0)
                    ->after('export_duration')
                    ->comment('Number of times downloaded');
            }

            if (!Schema::hasColumn('export_logs', 'last_downloaded_at')) {
                $table->timestamp('last_downloaded_at')
                    ->nullable()
                    ->after('download_count')
                    ->comment('Last download timestamp');
            }

            // Column Information
            if (!Schema::hasColumn('export_logs', 'exported_columns')) {
                $table->json('exported_columns')
                    ->nullable()
                    ->after('last_downloaded_at')
                    ->comment('List of columns included in export');
            }

            // Preview & Quality
            if (!Schema::hasColumn('export_logs', 'preview_path')) {
                $table->string('preview_path')
                    ->nullable()
                    ->after('exported_columns')
                    ->comment('Path to preview thumbnail');
            }

            if (!Schema::hasColumn('export_logs', 'quality_score')) {
                $table->integer('quality_score')
                    ->nullable()
                    ->after('preview_path')
                    ->comment('Export quality score (0-100)');
            }

            // Comparison & History
            if (!Schema::hasColumn('export_logs', 'previous_export_id')) {
                $table->foreignId('previous_export_id')
                    ->nullable()
                    ->after('quality_score')
                    ->comment('Reference to previous similar export');
            }

            if (!Schema::hasColumn('export_logs', 'comparison_data')) {
                $table->json('comparison_data')
                    ->nullable()
                    ->after('previous_export_id')
                    ->comment('Comparison metrics with previous export');
            }

            // Scheduled Exports
            if (!Schema::hasColumn('export_logs', 'is_scheduled')) {
                $table->boolean('is_scheduled')
                    ->default(false)
                    ->after('comparison_data')
                    ->comment('Whether this is a scheduled export');
            }

            if (!Schema::hasColumn('export_logs', 'schedule_frequency')) {
                $table->string('schedule_frequency')
                    ->nullable()
                    ->after('is_scheduled')
                    ->comment('Schedule frequency: daily, weekly, monthly');
            }

            if (!Schema::hasColumn('export_logs', 'next_scheduled_at')) {
                $table->timestamp('next_scheduled_at')
                    ->nullable()
                    ->after('schedule_frequency')
                    ->comment('Next scheduled export time');
            }
        });

        // Add indexes using raw SQL (Laravel 12 compatible)
        $this->addIndexIfNotExists('export_logs', 'download_count', 'export_logs_download_count_index');
        $this->addIndexIfNotExists('export_logs', 'quality_score', 'export_logs_quality_score_index');
        $this->addIndexIfNotExists('export_logs', 'is_scheduled', 'export_logs_is_scheduled_index');
        $this->addIndexIfNotExists('export_logs', 'next_scheduled_at', 'export_logs_next_scheduled_at_index');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Drop indexes
        $this->dropIndexIfExists('export_logs', 'export_logs_download_count_index');
        $this->dropIndexIfExists('export_logs', 'export_logs_quality_score_index');
        $this->dropIndexIfExists('export_logs', 'export_logs_is_scheduled_index');
        $this->dropIndexIfExists('export_logs', 'export_logs_next_scheduled_at_index');

        Schema::table('export_logs', function (Blueprint $table) {
            // Drop columns
            $columnsToDrop = [
                'page_count',
                'download_count',
                'last_downloaded_at',
                'exported_columns',
                'preview_path',
                'quality_score',
                'previous_export_id',
                'comparison_data',
                'is_scheduled',
                'schedule_frequency',
                'next_scheduled_at',
            ];

            foreach ($columnsToDrop as $column) {
                if (Schema::hasColumn('export_logs', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }

    /**
     * Check if index exists and add if it doesn't
     */
    protected function addIndexIfNotExists($table, $column, $indexName)
    {
        if (!$this->indexExists($table, $indexName)) {
            DB::statement("ALTER TABLE `{$table}` ADD INDEX `{$indexName}` (`{$column}`)");
        }
    }

    /**
     * Drop index if it exists
     */
    protected function dropIndexIfExists($table, $indexName)
    {
        if ($this->indexExists($table, $indexName)) {
            DB::statement("ALTER TABLE `{$table}` DROP INDEX `{$indexName}`");
        }
    }

    /**
     * Check if index exists (MySQL compatible)
     */
    protected function indexExists($table, $indexName)
    {
        $indexes = DB::select("SHOW INDEX FROM `{$table}` WHERE Key_name = ?", [$indexName]);
        return !empty($indexes);
    }
};
