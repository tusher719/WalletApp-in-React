<?php
// app/Http/Requests/Record/StoreRecordRequest.php
// VERSION: 6.0 - ADDED: _filters support for redirect preservation

namespace App\Http\Requests\Record;

use App\Models\Account;
use App\Models\WalletCat;
use App\Models\WalletSubCat;
use App\Models\Tag;
use App\Services\ReceiptService;
use Illuminate\Validation\Rule;

class StoreRecordRequest extends BaseRecordRequest
{
    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        $userId = auth()->id();

        return [
            ...ReceiptService::RULES,
            'type' => 'required|in:income,expense,transfer',
            'amount' => 'required|numeric|min:0.01|max:9999999999',

            // ✅ FIXED: Ownership check for account
            'account_id' => [
                'required',
                Rule::exists('accounts', 'id')->where('user_id', $userId),
            ],

            // ✅ FIXED: Ownership check for to_account (transfer only)
            'to_account_id' => [
                'nullable',
                'required_if:type,transfer',
                'different:account_id',
                Rule::exists('accounts', 'id')->where('user_id', $userId),
            ],

            // ✅ FIXED: Ownership check for category
            'category_id' => [
                'required',
                Rule::exists('wallet_cats', 'id')->where('user_id', $userId),
            ],

            // ✅ FIXED: Ownership check for subcategory + parent category check
            'subcategory_id' => [
                'nullable',
                function ($attribute, $value, $fail) use ($userId) {
                    if ($value) {
                        $subcategory = WalletSubCat::where('id', $value)
                            ->where('user_id', $userId)
                            ->first();

                        if (!$subcategory) {
                            $fail('The selected subcategory is invalid.');
                            return;
                        }

                        // Check if subcategory belongs to selected category
                        if ($this->category_id && $subcategory->category_id != $this->category_id) {
                            $fail('The subcategory does not belong to the selected category.');
                        }
                    }
                },
            ],

            'transaction_date' => 'required|date|after_or_equal:1970-01-01|before_or_equal:2100-01-01',
            'transaction_time' => ['required', 'regex:/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/'],
            'note' => 'nullable|string|max:1000',
            'payment_method' => 'nullable|in:cash,card,bank_transfer,mobile_banking,check,other',
            'reference_number' => 'nullable|string|max:100',
            'transfer_fee' => 'nullable|numeric|min:0|max:9999999999',
            'status' => 'required|in:completed,pending,cancelled',

            // ✅ FIXED: Ownership check for tags
            'tags' => 'nullable|array',
            'tags.*' => [
                Rule::exists('tags', 'id')->where('user_id', $userId),
            ],

            // Template reference
            'template_id' => [
                'nullable',
                Rule::exists('record_templates', 'id')->where('user_id', $userId),
            ],

            // ✅ NEW: Allow _filters array (for preserving URL filters after redirect)
            '_filters' => 'sometimes|array',
            '_filters.start_date' => 'sometimes|date',
            '_filters.end_date' => 'sometimes|date',
            '_filters.search' => 'sometimes|string|max:255',
            '_filters.type' => 'sometimes|string',
            '_filters.account_id' => 'sometimes|string',
            '_filters.status' => 'sometimes|string',
            '_filters.category_id' => 'sometimes|string',
            '_filters.subcategory_id' => 'sometimes|string',
            '_filters.tag_ids' => 'sometimes|string',
            '_filters.payment_method' => 'sometimes|string',
            '_filters.amount_min' => 'sometimes|numeric',
            '_filters.amount_max' => 'sometimes|numeric',
            '_filters.sort_by' => 'sometimes|string',
            '_filters.per_page' => 'sometimes|integer|min:10|max:200',
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return array_merge($this->commonMessages(), [
            'account_id.exists' => 'The selected account is invalid or does not belong to you.',
            'to_account_id.exists' => 'The destination account is invalid or does not belong to you.',
            'category_id.exists' => 'The selected category is invalid or does not belong to you.',
            'tags.*.exists' => 'One or more selected tags are invalid.',
            'template_id.exists' => 'The selected template is invalid or does not belong to you.',
        ]);
    }
}
