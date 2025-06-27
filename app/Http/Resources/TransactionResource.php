<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransactionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'icon' => $this->icon,
            'color_id' => $this->color_id,
            'status' => $this->status,
            'target_amount' => $this->target_amount,
            'saved_amount' => $this->saved_amount,
            'target_date' => $this->target_date,
            'current_date' => $this->current_date,
            'note' => $this->note,
            'user_id' => $this->user_id,
            'color' => $this->color ? [
                'id' => $this->color->id,
                'color_name' => $this->color->color_name,
                'color_code' => $this->color->color_code,
            ] : null,
        ];
    }
}
