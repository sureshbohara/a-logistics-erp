<?php

namespace Database\Seeders;

use App\Models\Master\Setting;
use App\Models\Auth\Tenant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $settings = [
            // General Settings
            ['general', 'company_name', 'Logiify ERP', 'string'],
            ['general', 'company_tagline', 'Simplifying Logistics, Amplifying Growth', 'string'],
            ['general', 'company_email', 'info@logiify.com', 'string'],
            ['general', 'company_phone', '+977-1-4XXXXXX', 'string'],
            ['general', 'company_address', 'Kathmandu, Nepal', 'string'],
            ['general', 'company_website', 'https://logiify.com', 'string'],
            ['general', 'logo_path', '', 'string'],
            ['general', 'favicon_path', '', 'string'],
            ['general', 'default_timezone', 'Asia/Kathmandu', 'string'],
            ['general', 'default_language', 'en', 'string'],

            // Finance Settings
            ['finance', 'default_currency', 'NPR', 'string'],
            ['finance', 'default_tax_rate', '13', 'int'],
            ['finance', 'invoice_prefix', 'INV-', 'string'],
            ['finance', 'bill_prefix', 'BILL-', 'string'],
            ['finance', 'pan_number', '', 'string'],
            ['finance', 'vat_number', '', 'string'],
            ['finance', 'bank_name', 'Nepal Bank Limited', 'string'],
            ['finance', 'bank_account_name', 'Logiify ERP Pvt Ltd', 'string'],
            ['finance', 'bank_account_number', '', 'string'],
            ['finance', 'bank_branch', 'Kathmandu', 'string'],

            // Mail Settings
            ['mail', 'mail_driver', 'smtp', 'string'],
            ['mail', 'mail_host', 'smtp.gmail.com', 'string'],
            ['mail', 'mail_port', '587', 'int'],
            ['mail', 'mail_username', '', 'string'],
            ['mail', 'mail_from_address', 'noreply@logiify.com', 'string'],
            ['mail', 'mail_from_name', 'Logiify ERP', 'string'],

            // Notification Settings
            ['notification', 'email_notifications', '1', 'bool'],
            ['notification', 'sms_notifications', '0', 'bool'],
            ['notification', 'low_stock_alert', '1', 'bool'],
            ['notification', 'invoice_due_alert', '1', 'bool'],

            // Security Settings
            ['security', 'password_min_length', '8', 'int'],
            ['security', 'require_uppercase', '1', 'bool'],
            ['security', 'require_number', '1', 'bool'],
            ['security', 'session_timeout', '60', 'int'],
            ['security', 'two_factor_auth', '0', 'bool'],
        ];

        foreach ($settings as [$group, $key, $value, $type]) {
            Setting::updateOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'group' => $group,
                    'key' => $key,
                ],
                [
                    'id' => Str::uuid(),
                    'value' => $value,
                    'type' => $type,
                    'is_public' => in_array($key, ['company_name', 'company_email', 'logo_path', 'favicon_path']),
                ]
            );
        }

        $this->command->info('✅ Settings seeded! Total: ' . count($settings));
    }
}