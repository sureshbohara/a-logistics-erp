<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Services\Master\SettingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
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
        $settings = $request->input('settings', []);
        
        if ($request->hasFile('logo')) {
            $logoPath = $this->handleFileUpload($request->file('logo'), 'logos', 'logo_path');
            if ($logoPath) {
                $settings['general']['logo_path'] = $logoPath;
            }
        }

        if ($request->hasFile('favicon')) {
            $faviconPath = $this->handleFileUpload($request->file('favicon'), 'favicons', 'favicon_path');
            if ($faviconPath) {
                $settings['general']['favicon_path'] = $faviconPath;
            }
        }

        $this->service->bulkUpdate($settings);
        
        return back()->with('success', 'Settings updated successfully.');
    }

    private function handleFileUpload($file, $folder, $settingKey): ?string
    {
        $allowedTypes = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/x-icon'];
        if (!in_array($file->getMimeType(), $allowedTypes)) {
            return null;
        }


        if ($file->getSize() > 2 * 1024 * 1024) {
            return null;
        }

        $oldPath = Setting::where('key', $settingKey)
            ->where('tenant_id', auth()->user()->tenant_id)
            ->value('value');
        
        if ($oldPath && Storage::disk('public')->exists($oldPath)) {
            Storage::disk('public')->delete($oldPath);
        }

        $path = $file->store($folder, 'public');
        
        return $path;
    }
}