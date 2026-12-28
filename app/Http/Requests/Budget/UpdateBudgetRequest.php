<?php

namespace App\Http\Requests\Budget;

class UpdateBudgetRequest extends StoreBudgetRequest
{
    public function rules(): array
    {
        return [...parent::rules(), 'status' => 'in:active,inactive'];
    }
}
