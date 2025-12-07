<?php

namespace App\Http\Requests\Record;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'type' => 'required|in:income,expense,transfer',
            'amount' => 'required|numeric|min:0.01',
            'account_id' => 'required|exists:accounts,id',
            'category_id' => 'required|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
            'transaction_date' => 'required|date',
            'note' => 'nullable|string|max:1000',
            'payment_method' => 'nullable|string|max:50',
            'reference_number' => 'nullable|string|max:100',
            'is_recurring' => 'boolean',
            'recurring_frequency' => 'nullable|in:daily,weekly,monthly,yearly',
            'status' => 'required|in:completed,pending,cancelled',

            // Transfer specific
            'to_account_id' => 'required_if:type,transfer|exists:accounts,id',
            'transfer_fee' => 'nullable|numeric|min:0',

            // Tags
            'tags' => 'nullable|array',
            'tags.*' => 'exists:tags,id',
        ];
    }
}
