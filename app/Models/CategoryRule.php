<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Collection;

/** "When the note has one of these words, it is this category." */
class CategoryRule extends Model
{
    protected $fillable = ['user_id', 'keywords', 'category_id', 'subcategory_id'];

    public function category(): BelongsTo
    {
        return $this->belongsTo(WalletCat::class, 'category_id');
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(WalletSubCat::class, 'subcategory_id');
    }

    /** @return string[] */
    public static function words(string $keywords): array
    {
        return array_values(array_unique(array_filter(array_map(fn ($word) => mb_strtolower(trim(preg_replace('/\s+/u', ' ', $word))), preg_split('/[,\n]/u', $keywords)), 'strlen')));
    }

    /**
     * The rule for a text, the longest word first because it says most.
     * A word counts from its beginning: "tea" is in "Tea stall" but not in "steak".
     * The same rules as lib/category-rules.ts.
     *
     * @param  Collection<int, self>  $rules  with their `category`
     */
    public static function match(Collection $rules, string $type, ?string $text): ?self
    {
        if (! filled($text)) {
            return null;
        }
        $best = null;
        $length = 0;
        foreach ($rules as $rule) {
            if ($rule->category?->type !== $type || $rule->category->status !== 'active') {
                continue;
            }
            foreach (self::words($rule->keywords) as $word) {
                if (mb_strlen($word) > $length && preg_match('/(?<![\p{L}\p{N}\p{M}])'.preg_quote($word, '/').'/iu', $text)) {
                    [$best, $length] = [$rule, mb_strlen($word)];
                }
            }
        }

        return $best;
    }
}
