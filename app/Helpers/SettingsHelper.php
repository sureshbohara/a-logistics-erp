<?php

namespace App\Helpers;

use App\Models\Master\Setting;
use Illuminate\Support\Facades\Auth;

class SettingsHelper
{
    public static function get(string $group, string $key, $default = null)
    {
        $tenantId = Auth::user()?->tenant_id;
        
        if (!$tenantId) {
            return $default;
        }

        $setting = Setting::where('tenant_id', $tenantId)
            ->where('group', $group)
            ->where('key', $key)
            ->first();

        return $setting ? $setting->value : $default;
    }

    public static function getCompanyInfo(): array
    {
        return [
            'name' => self::get('general', 'company_name', 'Your Company'),
            'tagline' => self::get('general', 'company_tagline', ''),
            'email' => self::get('general', 'company_email', ''),
            'phone' => self::get('general', 'company_phone', ''),
            'address' => self::get('general', 'company_address', ''),
            'website' => self::get('general', 'company_website', ''),
            'logo_path' => self::get('general', 'logo_path', ''),
            'favicon_path' => self::get('general', 'favicon_path', ''),
            'pan_number' => self::get('finance', 'pan_number', ''),
            'vat_number' => self::get('finance', 'vat_number', ''),
        ];
    }
}