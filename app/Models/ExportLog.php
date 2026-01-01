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
        'filename',
        'file_size',
        'export_duration',
        'filters',
        'columns',
        'record_dates', // ✅ ADD THIS LINE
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
        'record_dates' => 'array', // ✅ ADD THIS LINE
        'download_completed' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'downloaded_at' => 'datetime',
    ];

    /**
     * Relationship: Export log belongs to user
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * ✅ Get last export for user by format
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
     * ✅ Get comprehensive export stats for user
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

        // ✅ Most used format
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
     * ✅ Get recent export history
     */
    public static function getRecentHistory($userId, $limit = 10)
    {
        return static::where('user_id', $userId)
            ->where('status', 'success')
            ->latest()
            ->limit($limit)
            ->get();
    }

    /**
     * ✅ Get export trends (last 30 days)
     */
    public static function getExportTrends($userId, $days = 30)
    {
        return static::where('user_id', $userId)
            ->where('status', 'success')
            ->where('created_at', '>=', now()->subDays($days))
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as count'),
                'format'
            )
            ->groupBy('date', 'format')
            ->orderBy('date')
            ->get();
    }

    /**
     * ✅ Get popular filters
     */
    public static function getPopularFilters($userId, $limit = 5)
    {
        $logs = static::where('user_id', $userId)
            ->where('status', 'success')
            ->whereNotNull('filters')
            ->get();

        $filterCombinations = [];

        foreach ($logs as $log) {
            if (!empty($log->filters)) {
                $key = json_encode($log->filters);
                if (!isset($filterCombinations[$key])) {
                    $filterCombinations[$key] = [
                        'filters' => $log->filters,
                        'date_range' => $log->date_range,
                        'count' => 0,
                    ];
                }
                $filterCombinations[$key]['count']++;
            }
        }

        // Sort by usage count
        usort($filterCombinations, function($a, $b) {
            return $b['count'] - $a['count'];
        });

        return array_slice($filterCombinations, 0, $limit);
    }

    /**
     * ✅ Get device statistics
     */
    public static function getDeviceStats($userId)
    {
        return [
            'by_device' => static::where('user_id', $userId)
                ->where('status', 'success')
                ->select('device_type', DB::raw('count(*) as count'))
                ->groupBy('device_type')
                ->get(),
            'by_browser' => static::where('user_id', $userId)
                ->where('status', 'success')
                ->select('browser', DB::raw('count(*) as count'))
                ->groupBy('browser')
                ->get(),
            'by_os' => static::where('user_id', $userId)
                ->where('status', 'success')
                ->select('operating_system', DB::raw('count(*) as count'))
                ->groupBy('operating_system')
                ->get(),
        ];
    }

    /**
     * ✅ Get time-based statistics
     */
    public static function getTimeStats($userId)
    {
        return [
            'by_time_of_day' => static::where('user_id', $userId)
                ->where('status', 'success')
                ->select('time_of_day', DB::raw('count(*) as count'))
                ->groupBy('time_of_day')
                ->get(),
            'by_day_of_week' => static::where('user_id', $userId)
                ->where('status', 'success')
                ->select('day_of_week', DB::raw('count(*) as count'))
                ->groupBy('day_of_week')
                ->get(),
        ];
    }

    /**
     * ✅ Detect device type from user agent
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
     * ✅ Detect browser from user agent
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
     * ✅ Detect OS from user agent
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
     * ✅ Get time of day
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
     * ✅ Format file size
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
