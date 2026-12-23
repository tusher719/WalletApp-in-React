<?php

namespace App\Http\Requests\Settings;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],

            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique(User::class)->ignore($this->user()->id),
            ],

            'phone' => ['nullable', 'string', 'max:20', 'regex:/^\+?[0-9][0-9 ()\-]{5,}$/'],
            'birthday' => ['nullable', 'date_format:Y-m-d', 'before:today', 'after:1900-01-01'],
            'occupation' => ['nullable', 'string', 'max:80'],
            'bio' => ['nullable', 'string', 'max:300'],
        ];
    }

    public function messages(): array
    {
        return ['phone.regex' => 'Use digits, spaces, brackets and dashes, like +880 1712-345678.'];
    }
}
