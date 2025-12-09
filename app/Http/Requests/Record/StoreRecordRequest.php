<?php
// app/Http/Requests/Record/StoreRecordRequest.php
// VERSION: 4.0 - REFACTORED: Using BaseRecordRequest (DRY)

namespace App\Http\Requests\Record;

class StoreRecordRequest extends BaseRecordRequest
{
    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return array_merge($this->commonRules(), [
            // ✅ Store-specific: Template reference
            'template_id' => 'nullable|exists:record_templates,id',
        ]);
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return $this->commonMessages();
    }
}
