<?php

namespace App\Http\Requests\Budget;

use Illuminate\Foundation\Http\FormRequest;

class StoreBudgetRequest extends FormRequest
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
            'category_ids.*' => 'exists:wallet_cats,id',
            'subcategory_ids' => 'nullable|array',
            'subcategory_ids.*' => 'exists:wallet_sub_cats,id',
            'tag_ids' => 'nullable|array',
            'tag_ids.*' => 'exists:tags,id',
            'account_ids' => 'nullable|array',
            'account_ids.*' => 'exists:accounts,id',
            'overspent_alert' => 'boolean',
            'risk_alert' => 'boolean',
            'alert_threshold' => 'nullable|integer|min:0|max:100',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Budget name is required',
            'amount.required' => 'Budget amount is required',
            'amount.min' => 'Budget amount must be at least 0',
            'period.required' => 'Budget period is required',
            'start_date.required_if' => 'Start date is required for one-time budgets',
            'end_date.required_if' => 'End date is required for one-time budgets',
            'end_date.after' => 'End date must be after start date',
        ];
    }
}
