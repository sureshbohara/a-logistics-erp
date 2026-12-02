<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Services\Master\SettingService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SettingController extends Controller
{
    public function __construct(protected SettingService $service) {}



    public function index(){
        return Inertia::render('Master/Settings/Index', [
            'settings' => $this->service->getGrouped(),
        ]);
    }



    public function update(Request $request){
        $this->service->bulkUpdate($request->input('settings', []));
        return back()->with('success', 'Settings updated successfully.');
    }
}