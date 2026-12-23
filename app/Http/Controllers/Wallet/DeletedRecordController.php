<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Record;
use App\Services\RecordService;
use Inertia\Inertia;

/** Transactions the user deleted. They stay here until they are restored or deleted for good. */
class DeletedRecordController extends Controller
{
    public function index()
    {
        return Inertia::render('wallets/Records/Deleted', [
            'records' => $this->own()
                ->with(['account:id,name', 'toAccount:id,name', 'category:id,name,category_icon,color', 'subcategory:id,name,subcat_icon,color'])
                ->latest('deleted_at')->latest('id')
                ->paginate(max(10, min((int) request('per_page', 50), 200)))
                ->withQueryString(),
        ]);
    }

    public function restore(int $id, RecordService $records)
    {
        $records->restoreRecord($this->own()->findOrFail($id));

        return back();
    }

    public function destroy(int $id)
    {
        $this->own()->findOrFail($id)->forceDelete();

        return back();
    }

    public function empty()
    {
        $this->own()->forceDelete();

        return back();
    }

    private function own()
    {
        return Record::onlyTrashed()->where('user_id', auth()->id());
    }
}
