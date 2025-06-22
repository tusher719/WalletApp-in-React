<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray($request)
    {
        $this->loadMissing('taskList');

        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'is_completed' => $this->is_completed,
            'due_date' => $this->due_date,
            'task_list_id' => $this->task_list_id,
            'taskList' => $this->taskList ? [ // Changed to taskList (camelCase)
                'id' => $this->taskList->id,
                'title' => $this->taskList->title,
            ] : null,
        ];
    }
}
