<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /** The drawn covers, see Cover.tsx. */
    public const COVERS = ['waves', 'rosettes', 'coins', 'weave', 'plain'];

    /** As dayjs writes them, see preferences.ts. */
    public const DATE_FORMATS = ['D MMM YYYY', 'MMM D, YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'];

    /** `week_start`: 0 is Sunday, 1 Monday and 6 Saturday. */
    public const DEFAULT_PREFERENCES = ['default_account_id' => null, 'week_start' => 6, 'date_format' => 'D MMM YYYY', 'cover' => 'waves', 'saved_filters' => []];

    /** Every preference, with the default for those that were never chosen. */
    /** The one who runs the app and reads the messages from Help: the oldest account, unless OWNER_ID names another. */
    public function isOwner(): bool
    {
        return $this->id === (int) (config('app.owner_id') ?: self::min('id'));
    }

    public function allPreferences(): array
    {
        return [...self::DEFAULT_PREFERENCES, ...($this->preferences ?? [])];
    }

    public function setPreferences(array $changes): void
    {
        $this->preferences = [...($this->preferences ?? []), ...$changes];
    }

    /** The first day of the week of whoever is signed in. */
    public static function weekStart(): int
    {
        return auth()->user()?->allPreferences()['week_start'] ?? self::DEFAULT_PREFERENCES['week_start'];
    }

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'birthday',
        'occupation',
        'bio',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'photo_path',
        'cover_path',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'birthday' => 'date:Y-m-d',
            'preferences' => 'array',
        ];
    }
}
