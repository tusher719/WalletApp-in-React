<?php
// app/Http/Requests/Record/BaseRecordRequest.php
// VERSION: 2.0 - FIXED: Added date formatting to prevent timezone issues

namespace App\Http\Requests\Record;

use Illuminate\Foundation\Http\FormRequest;

abstract class BaseRecordRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the common validation rules that apply to the request.
     */
    protected function commonRules(): array
    {
        return [
            'type' => 'required|in:income,expense,transfer',
            'amount' => 'required|numeric|min:0.01',
            'account_id' => 'required|exists:accounts,id',
            'category_id' => 'required|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
            'transaction_date' => 'required|date|before_or_equal:today', // ✅ Added validation
            'transaction_time' => ['required', 'string', 'regex:/^([0-1][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/'],
            'note' => 'nullable|string|max:1000',
            'payment_method' => 'nullable|in:cash,card,bank_transfer,mobile_banking,check,other',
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

    /**
     * Get the common validation messages.
     */
    protected function commonMessages(): array
    {
        return [
            'type.required' => 'Transaction type is required',
            'type.in' => 'Invalid transaction type',
            'amount.required' => 'Amount is required',
            'amount.min' => 'Amount must be at least 0.01',
            'amount.max' => 'This amount is too large',
            'transfer_fee.max' => 'This fee is too large',
            'account_id.required' => 'Account is required',
            'account_id.exists' => 'Selected account does not exist',
            'category_id.required' => 'Category is required',
            'category_id.exists' => 'Selected category does not exist',
            'transaction_date.required' => 'Transaction date is required',
            'transaction_date.date' => 'Transaction date must be a valid date',
            'transaction_date.before_or_equal' => 'Transaction date cannot be in the future',
            'transaction_time.required' => 'Transaction time is required',
            'transaction_time.regex' => 'Transaction time must be in HH:mm format (e.g., 14:30)',
            'payment_method.in' => 'Invalid payment method selected',
            'to_account_id.required_if' => 'Destination account is required for transfers',
            'to_account_id.exists' => 'Selected destination account does not exist',
            'transfer_fee.numeric' => 'Transfer fee must be a number',
            'transfer_fee.min' => 'Transfer fee must be at least 0',
        ];
    }

    /**
     * ✅ FIXED: Prepare data for validation - Handle date and time format
     */
    protected function prepareForValidation()
    {
        $merge = [];

        // ✅ FIX: Ensure date is in Y-m-d format to avoid timezone issues
        if ($this->has('transaction_date') && !empty($this->transaction_date)) {
            try {
                // Parse and format to ensure consistent Y-m-d format
                $date = \Carbon\Carbon::parse($this->transaction_date);
                $merge['transaction_date'] = $date->format('Y-m-d');
            } catch (\Exception $e) {
                // If parsing fails, keep original value for validation to catch
                $merge['transaction_date'] = $this->transaction_date;
            }
        }

        // Convert HH:mm to HH:mm:ss if needed
        if ($this->has('transaction_time') && !empty($this->transaction_time)) {
            $time = $this->transaction_time;

            // If time is in HH:mm format (no seconds), add :00
            if (strlen($time) === 5 && substr_count($time, ':') === 1) {
                $merge['transaction_time'] = $time . ':00';
            }
        } else {
            // If no time provided, set current time
            $merge['transaction_time'] = now()->format('H:i:s');
        }

        if (!empty($merge)) {
            $this->merge($merge);
        }
    }
}
