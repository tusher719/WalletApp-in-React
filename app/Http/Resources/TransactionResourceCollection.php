<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\ResourceCollection;

class TransactionResourceCollection extends ResourceCollection
{
    public function toArray($request)
    {
        return [
            'data' => $this->collection->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'name' => $transaction->name,
                    'icon' => $transaction->icon,
                    'color_id' => $transaction->color_id,
                    'status' => $transaction->status,
                    'target_amount' => $transaction->target_amount,
                    'saved_amount' => $transaction->saved_amount,
                    'target_date' => $transaction->target_date,
                    'current_date' => $transaction->current_date,
                    'note' => $transaction->note,
                    'user_id' => $transaction->user_id,
                    'color' => $transaction->color ? [
                        'id' => $transaction->color->id,
                        'color_name' => $transaction->color->color_name,
                        'color_code' => $transaction->color->color_code,
                    ] : null,
                    'histories' => $transaction->histories->map(function ($history) {
                        return [
                            'id' => $history->id,
                            'transaction_id' => $history->transaction_id,
                            'type' => $history->type,
                            'amount' => $history->amount,
                            'payment_method' => $history->payment_method,
                            'charge' => $history->charge,
                            'status' => $history->status,
                            'transaction_ref' => $history->transaction_ref,
                            'date' => $history->date,
                            'time' => $history->time,
                            'attachment' => $history->attachment,
                            'note' => $history->note,
                            'created_at' => $history->created_at,
                        ];
                    }),
                ];
            }),
            'current_page' => $this->currentPage(),
            'last_page' => $this->lastPage(),
            'per_page' => $this->perPage(),
            'total' => $this->total(),
            'from' => $this->firstItem(),
            'to' => $this->lastItem(),
        ];
    }
}
