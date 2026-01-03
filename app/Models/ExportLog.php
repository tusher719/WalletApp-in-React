<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

class ExportLog extends Model
{
    protected $fillable = [
        'user_id',
        'format',
        'record_count',
        'page_count',
        'download_count',
        'last_downloaded_at',
        'filename',
        'file_size',
        'export_duration',
        'exported_columns',
        'preview_path',
        'quality_score',
        'previous_export_id',
        'comparison_data',
        'is_scheduled',
        'schedule_frequency',
        'next_scheduled_at',
        'filters',
        'columns',
        'record_dates',
        'date_range',
        'search_term',
        'ip_address',
        'user_agent',
        'device_type',
        'browser',
        'operating_system',
        'status',
        'error_message',
        'download_completed',
        'downloaded_at',
        'time_of_day',
        'day_of_week',
    ];

    protected $casts = [
        'filters' => 'array',
        'columns' => 'array',
        'record_dates' => 'array',
        'exported_columns' => 'array',
        'comparison_data' => 'array',
        'download_completed' => 'boolean',
        'is_scheduled' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'downloaded_at' => 'datetime',
        'last_downloaded_at' => 'datetime',
        'next_scheduled_at' => 'datetime',
        'page_count' => 'integer',
        'download_count' => 'integer',
        'quality_score' => 'integer',
        'export_duration' => 'decimal:2',
    ];

    /**
     * Relationship: Export log belongs to user
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relationship: Previous export
     */
    public function previousExport(): BelongsTo
    {
        return $this->belongsTo(ExportLog::class, 'previous_export_id');
    }

    /**
     * Calculate quality score based on various factors
     */
    public function calculateQualityScore(): int
    {
        $score = 0;

        // Has filters applied (20 points)
        if (!empty($this->filters) && count($this->filters) > 0) {
            $score += 20;
        }

        // Has date range (15 points)
        if (!empty($this->date_range)) {
            $score += 15;
        }

        // Has record dates (15 points)
        if (!empty($this->record_dates) && count($this->record_dates) > 0) {
            $score += 15;
        }

        // Good number of records (25 points)
        if ($this->record_count > 0) {
            if ($this->record_count >= 100) {
                $score += 25;
            } elseif ($this->record_count >= 50) {
                $score += 20;
            } elseif ($this->record_count >= 10) {
                $score += 15;
            } else {
                $score += 10;
            }
        }

        // Fast export duration (15 points)
        if ($this->export_duration) {
            if ($this->export_duration < 5) {
                $score += 15;
            } elseif ($this->export_duration < 10) {
                $score += 10;
            } else {
                $score += 5;
            }
        }

        // Has custom columns (10 points)
        if (!empty($this->exported_columns) && count($this->exported_columns) > 0) {
            $score += 10;
        }

        return min($score, 100);
    }

    /**
     * Increment download count
     */
    public function incrementDownloadCount(): void
    {
        $this->increment('download_count');
        $this->update(['last_downloaded_at' => now()]);
    }

    /**
     * Get last export for user by format
     */
    public static function getLastExport($userId, $format = null)
    {
        $query = static::where('user_id', $userId)
            ->where('status', 'success');

        if ($format) {
            $query->where('format', $format);
        }

        return $query->latest()->first();
    }

    /**
     * Get comprehensive export stats for user
     */
    public static function getExportStats($userId)
    {
        $stats = [
            'csv' => [
                'count' => static::where('user_id', $userId)->where('format', 'csv')->where('status', 'success')->count(),
                'last' => static::getLastExport($userId, 'csv'),
                'total_records' => static::where('user_id', $userId)->where('format', 'csv')->where('status', 'success')->sum('record_count'),
            ],
            'excel' => [
                'count' => static::where('user_id', $userId)->where('format', 'excel')->where('status', 'success')->count(),
                'last' => static::getLastExport($userId, 'excel'),
                'total_records' => static::where('user_id', $userId)->where('format', 'excel')->where('status', 'success')->sum('record_count'),
            ],
            'pdf' => [
                'count' => static::where('user_id', $userId)->where('format', 'pdf')->where('status', 'success')->count(),
                'last' => static::getLastExport($userId, 'pdf'),
                'total_records' => static::where('user_id', $userId)->where('format', 'pdf')->where('status', 'success')->sum('record_count'),
            ],
            'total' => static::where('user_id', $userId)->where('status', 'success')->count(),
            'this_month' => static::where('user_id', $userId)
                ->where('status', 'success')
                ->whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->count(),
            'this_week' => static::where('user_id', $userId)
                ->where('status', 'success')
                ->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])
                ->count(),
            'avg_records' => (int) static::where('user_id', $userId)
                ->where('status', 'success')
                ->avg('record_count'),
            'total_records_exported' => static::where('user_id', $userId)
                ->where('status', 'success')
                ->sum('record_count'),
        ];

        // Most used format
        $mostUsed = static::where('user_id', $userId)
            ->where('status', 'success')
            ->select('format', DB::raw('count(*) as count'))
            ->groupBy('format')
            ->orderByDesc('count')
            ->first();

        $stats['most_used_format'] = $mostUsed ? [
            'format' => $mostUsed->format,
            'count' => $mostUsed->count
        ] : null;

        return $stats;
    }

    /**
     * Detect device type from user agent
     */
    public static function detectDeviceType($userAgent)
    {
        if (preg_match('/mobile|android|iphone|ipad|phone/i', $userAgent)) {
            return 'mobile';
        } elseif (preg_match('/tablet|ipad/i', $userAgent)) {
            return 'tablet';
        }
        return 'desktop';
    }

    /**
     * Detect browser from user agent
     */
    public static function detectBrowser($userAgent)
    {
        if (preg_match('/Firefox/i', $userAgent)) return 'Firefox';
        if (preg_match('/Chrome/i', $userAgent)) return 'Chrome';
        if (preg_match('/Safari/i', $userAgent)) return 'Safari';
        if (preg_match('/Edge/i', $userAgent)) return 'Edge';
        if (preg_match('/Opera|OPR/i', $userAgent)) return 'Opera';
        return 'Other';
    }

    /**
     * Detect OS from user agent
     */
    public static function detectOS($userAgent)
    {
        if (preg_match('/Windows/i', $userAgent)) return 'Windows';
        if (preg_match('/Macintosh|Mac OS X/i', $userAgent)) return 'Mac';
        if (preg_match('/Linux/i', $userAgent)) return 'Linux';
        if (preg_match('/Android/i', $userAgent)) return 'Android';
        if (preg_match('/iPhone|iPad|iPod/i', $userAgent)) return 'iOS';
        return 'Other';
    }

    /**
     * Get time of day
     */
    public static function getTimeOfDay()
    {
        $hour = now()->hour;

        if ($hour >= 5 && $hour < 12) return 'morning';
        if ($hour >= 12 && $hour < 17) return 'afternoon';
        if ($hour >= 17 && $hour < 21) return 'evening';
        return 'night';
    }

    /**
     * Format file size
     */
    public function getFormattedFileSizeAttribute()
    {
        if (!$this->file_size) return null;

        $bytes = $this->file_size;

        if ($bytes < 1024) return $bytes . ' B';
        if ($bytes < 1048576) return round($bytes / 1024, 2) . ' KB';
        return round($bytes / 1048576, 2) . ' MB';
    }
}
