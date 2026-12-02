<?php

namespace Database\Seeders;

use App\Models\Master\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $tenantId = \App\Models\Auth\Tenant::first()?->id;
        if (!$tenantId) return;

        $defaults = [
            ['group' => 'general', 'key' => 'app_name', 'value' => 'Nexus ERP', 'type' => 'string'],
            ['group' => 'general', 'key' => 'app_logo', 'value' => '', 'type' => 'string'],
            ['group' => 'general', 'key' => 'app_favicon', 'value' => '', 'type' => 'string'],
            ['group' => 'general', 'key' => 'date_format', 'value' => 'Y-m-d', 'type' => 'string'],
            ['group' => 'general', 'key' => 'currency_symbol_position', 'value' => 'before', 'type' => 'string'],

            ['group' => 'mail', 'key' => 'mail_host', 'value' => 'smtp.mailtrap.io', 'type' => 'string'],
            ['group' => 'mail', 'key' => 'mail_port', 'value' => '587', 'type' => 'int'],
            ['group' => 'mail', 'key' => 'mail_username', 'value' => '', 'type' => 'string'],
            ['group' => 'mail', 'key' => 'mail_from_address', 'value' => 'noreply@example.com', 'type' => 'string'],

            ['group' => 'finance', 'key' => 'invoice_due_days', 'value' => '30', 'type' => 'int'],
            ['group' => 'finance', 'key' => 'tax_inclusive', 'value' => '0', 'type' => 'bool'],
            ['group' => 'finance', 'key' => 'fiscal_year_start', 'value' => '07-16', 'type' => 'string'],

            ['group' => 'notification', 'key' => 'email_notifications', 'value' => '1', 'type' => 'bool'],
            ['group' => 'notification', 'key' => 'sms_notifications', 'value' => '0', 'type' => 'bool'],

            ['group' => 'security', 'key' => 'session_timeout_minutes', 'value' => '120', 'type' => 'int'],
            ['group' => 'security', 'key' => 'password_min_length', 'value' => '8', 'type' => 'int'],
            ['group' => 'security', 'key' => 'enable_2fa', 'value' => '0', 'type' => 'bool'],
        ];

        foreach ($defaults as $s) {
            Setting::updateOrCreate(
                ['tenant_id' => $tenantId, 'group' => $s['group'], 'key' => $s['key']],
                ['value' => $s['value'], 'type' => $s['type'], 'is_public' => false]
            );
        }
    }
}