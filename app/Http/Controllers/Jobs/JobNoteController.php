<?php

namespace App\Http\Controllers\Jobs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Jobs\JobNoteRequest;
use App\Models\Jobs\{Job, JobNote};
use Illuminate\Support\Facades\Auth;

class JobNoteController extends Controller
{
    public function store(JobNoteRequest $request, Job $job)
    {
        $data = $request->validated();

        $data['job_id'] = $job->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['employee_id'] = Auth::user()->employee_id;

        JobNote::create($data);

        return back()->with('success', 'Note added successfully.');
    }

    public function update(
        JobNoteRequest $request,
        Job $job,
        JobNote $note
    ) {
        abort_if($note->job_id !== $job->id, 403);

        $note->update($request->validated());

        return back()->with('success', 'Note updated successfully.');
    }

    public function destroy(Job $job, JobNote $note)
    {
        abort_if($note->job_id !== $job->id, 403);

        $note->delete();

        return back()->with('success', 'Note deleted successfully.');
    }
}
