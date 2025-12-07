<?php

namespace App\Http\Requests\Record;

use Illuminate\Foundation\Http\FormRequest;

class StoreRecordRequest extends FormRequest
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

    public function messages(): array
    {
        return [
            'type.required' => 'Transaction type is required',
            'amount.required' => 'Amount is required',
            'amount.min' => 'Amount must be at least 0.01',
            'account_id.required' => 'Account is required',
            'category_id.required' => 'Category is required',
            'transaction_date.required' => 'Transaction date is required',
            'to_account_id.required_if' => 'Destination account is required for transfers',
        ];
    }
}
