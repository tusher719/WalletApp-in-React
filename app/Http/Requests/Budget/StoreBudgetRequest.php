<?php

namespace App\Http\Requests\Budget;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBudgetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** Everything a budget counts must belong to the user. */
    public function rules(): array
    {
        $own = fn (string $table) => Rule::exists($table, 'id')->where('user_id', $this->user()->id);

        return [
            'name' => 'required|string|max:255',
            'amount' => 'required|numeric|gt:0|max:9999999999999.99',
            'period' => 'required|in:daily,weekly,monthly,yearly,one-time',
            'start_date' => 'nullable|required_if:period,one-time|date',
            'end_date' => 'nullable|required_if:period,one-time|date|after_or_equal:start_date',
            'category_ids' => 'nullable|array',
            'category_ids.*' => [$own('wallet_cats')],
            'subcategory_ids' => 'nullable|array',
            'subcategory_ids.*' => [$own('wallet_sub_cats')],
            'tag_ids' => 'nullable|array',
            'tag_ids.*' => [$own('tags')],
            'account_ids' => 'nullable|array',
            'account_ids.*' => [$own('accounts')],
            'overspent_alert' => 'boolean',
            'risk_alert' => 'boolean',
            'alert_threshold' => 'nullable|integer|min:1|max:100',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Enter a name',
            'amount.required' => 'Enter an amount',
            'amount.gt' => 'Enter an amount above 0',
            'start_date.required_if' => 'Choose a start date',
            'end_date.required_if' => 'Choose an end date',
            'end_date.after_or_equal' => 'The end date can’t be before the start date',
            'category_ids.*' => 'Choose your own categories',
            'subcategory_ids.*' => 'Choose your own subcategories',
            'tag_ids.*' => 'Choose your own tags',
            'account_ids.*' => 'Choose your own accounts',
        ];
    }
}
