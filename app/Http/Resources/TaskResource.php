<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'is_completed' => $this->is_completed,
            'is_starred' => $this->is_starred,
            'priority' => $this->priority,
            // Only the day. A full date and time is in UTC, which is the day before in Dhaka.
            'due_date' => $this->due_date?->format('Y-m-d'),
            'task_list_id' => $this->task_list_id,
            'list_title' => $this->whenLoaded('taskList', fn () => $this->taskList->title),
        ];
    }
}
