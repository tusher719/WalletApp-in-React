<?php
// app/Http/Requests/Record/UpdateRecordRequest.php
// VERSION: 4.0 - REFACTORED: Using BaseRecordRequest (DRY)

namespace App\Http\Requests\Record;

class UpdateRecordRequest extends BaseRecordRequest
{
    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        // ✅ Update uses exact same rules as Store (minus template_id)
        return $this->commonRules();
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return $this->commonMessages();
    }
}
