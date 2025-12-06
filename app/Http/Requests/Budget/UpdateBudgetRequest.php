<?php

namespace App\Http\Requests\Budget;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBudgetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'period' => 'required|in:daily,weekly,monthly,yearly,one-time',
            'start_date' => 'nullable|required_if:period,one-time|date',
            'end_date' => 'nullable|required_if:period,one-time|date|after:start_date',
            'category_ids' => 'nullable|array',
            'subcategory_ids' => 'nullable|array',
            'tag_ids' => 'nullable|array',
            'account_ids' => 'nullable|array',
            'overspent_alert' => 'boolean',
            'risk_alert' => 'boolean',
            'alert_threshold' => 'nullable|integer|min:0|max:100',
            'status' => 'in:active,inactive',
        ];
    }
}
