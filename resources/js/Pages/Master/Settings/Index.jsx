import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    Settings, Building2, Mail, DollarSign, Bell, Shield,
    Save, Loader2, ChevronRight,
} from 'lucide-react';

const GROUP_META = {
    general:  { label: 'General',  icon: Building2 },
    mail:     { label: 'Mail',     icon: Mail },
    finance:  { label: 'Finance',  icon: DollarSign },
    notification: { label: 'Notifications', icon: Bell },
    security: { label: 'Security', icon: Shield },
};

export default function SettingsIndex({ settings }) {
    const groups = Object.keys(settings || {});
    const [activeGroup, setActiveGroup] = useState(groups[0] ?? 'general');

  
    const initialData = {};
    Object.entries(settings || {}).forEach(([group, items]) => {
        items.forEach((item) => {
            initialData[`${group}.${item.key}`] = item.value ?? '';
        });
    });

    const { data, setData, put, processing } = useForm(initialData);

    const submit = (e) => {
        e.preventDefault();

      
        const payload = {};
        Object.entries(data).forEach(([path, value]) => {
            const [group, key] = path.split('.');
            if (!payload[group]) payload[group] = {};
            payload[group][key] = value;
        });

        put(route('master.settings.update'), {
            data: { settings: payload },
            preserveScroll: true,
        });
    };

    const renderField = (group, item) => {
        const path = `${group}.${item.key}`;
        const value = data[path] ?? '';

 
        if (item.type === 'bool' || value === '1' || value === '0') {
            return (
                <label className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer">
                    <span className="text-sm text-gray-700 dark:text-gray-300">{item.key}</span>
                    <input
                        type="checkbox"
                        checked={value === '1' || value === 'true' || value === true}
                        onChange={(e) => setData(path, e.target.checked ? '1' : '0')}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-600"
                    />
                </label>
            );
        }

        if (item.type === 'int' || item.type === 'json') {
            return (
                <div>
                    <label className="form-label capitalize">{item.key.replace(/_/g, ' ')}</label>
                    <textarea
                        value={value}
                        onChange={(e) => setData(path, e.target.value)}
                        rows={3}
                        className="form-input font-mono text-xs"
                    />
                </div>
            );
        }

        return (
            <div>
                <label className="form-label capitalize">{item.key.replace(/_/g, ' ')}</label>
                <input
                    type="text"
                    value={value}
                    onChange={(e) => setData(path, e.target.value)}
                    className="form-input"
                />
            </div>
        );
    };

    return (
        <AppLayout title="Settings">
            <Head title="System Settings" />

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <Breadcrumb
                        title="System"
                        subTitle="Settings"
                        breadcrumbItems={[
                            { label: 'System', href: route('dashboard') },
                            { label: 'System Settings', href: route('master.settings.index') },
                        ]}
                    />
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                      
                        <div className="lg:col-span-1">
                            <div className="card p-2">
                                {groups.length > 0 ? (
                                    groups.map((group) => {
                                        const meta = GROUP_META[group] || { label: group, icon: Settings };
                                        const Icon = meta.icon;
                                        const isActive = activeGroup === group;

                                        return (
                                            <button
                                                key={group}
                                                type="button"
                                                onClick={() => setActiveGroup(group)}
                                                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg mb-1 transition-colors text-left ${
                                                    isActive
                                                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 font-medium'
                                                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700/50'
                                                }`}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <Icon className="w-4 h-4" />
                                                    {meta.label}
                                                </span>
                                                {isActive && <ChevronRight className="w-4 h-4" />}
                                            </button>
                                        );
                                    })
                                ) : (
                                    <p className="text-sm text-gray-500 p-4">No settings configured.</p>
                                )}
                            </div>
                        </div>

                 
                        <div className="lg:col-span-3">
                            <div className="card p-6">
                                <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-200 dark:border-slate-700">
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                        <Settings className="w-5 h-5 text-emerald-600" />
                                        {GROUP_META[activeGroup]?.label ?? activeGroup} Settings
                                    </h2>
                                </div>

                                <div className="space-y-5">
                                    {(settings[activeGroup] ?? []).map((item) => (
                                        <div key={item.key}>
                                            {renderField(activeGroup, item)}
                                            {item.description && (
                                                <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                                            )}
                                        </div>
                                    ))}

                                    {(settings[activeGroup] ?? []).length === 0 && (
                                        <p className="text-sm text-gray-500">No settings in this group.</p>
                                    )}
                                </div>

                                <div className="mt-8 pt-5 border-t border-gray-200 dark:border-slate-700 flex justify-end">
                                    <Button type="submit" isLoading={processing} disabled={processing}>
                                        {processing ? (
                                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="w-4 h-4 mr-2" /> Save Settings</>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}