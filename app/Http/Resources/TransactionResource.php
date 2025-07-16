<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransactionResource extends JsonResource
{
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
            'histories' => $this->histories->map(function ($history) {
                return [
                    'id' => $history->id,
                    'transaction_id' => $history->transaction_id,
                    'type' => $history->type,
                    'amount' => $history->amount,
                    'payment_method' => $history->payment_method,
                    'charge' => $history->charge,
                    'status' => $history->status,
                    'transaction_ref' => $history->transaction_ref,
                    'date' => $history->date ? $history->date->toDateString() : null,
                    'time' => $history->time ? $history->time->format('H:i') : null,
                    'attachment' => $history->attachment,
                    'note' => $history->note,
                    'created_at' => $history->created_at->toDateTimeString(),
                ];
            }),
        ];
    }
}
