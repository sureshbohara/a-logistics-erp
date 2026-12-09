import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    Settings, Building2, Mail, DollarSign, Bell, Shield,
    Save, Loader2, ChevronRight, Upload, Image,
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
    const [logoPreview, setLogoPreview] = useState(null);
    const [faviconPreview, setFaviconPreview] = useState(null);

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

        const formData = new FormData();
        formData.append('settings', JSON.stringify(payload));

        // Append files if selected
        if (logoPreview) {
            formData.append('logo', logoPreview);
        }
        if (faviconPreview) {
            formData.append('favicon', faviconPreview);
        }

        put(route('master.settings.update'), formData, {
            preserveScroll: true,
        });
    };

    const handleLogoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLogoPreview(file);
        }
    };

    const handleFaviconUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFaviconPreview(file);
        }
    };

    const renderField = (group, item) => {
        const path = `${group}.${item.key}`;
        const value = data[path] ?? '';

        if (item.type === 'bool' || value === '1' || value === '0') {
            return (
                <label className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                        {item.key.replace(/_/g, ' ')}
                    </span>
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

    const renderLogoUpload = () => {
        const logoPath = data['general.logo_path'] ?? '';
        
        return (
            <div className="space-y-3">
                <label className="form-label">Company Logo</label>
                <div className="flex items-center gap-4">
                    <div className="w-24 h-24 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-slate-800">
                        {logoPreview ? (
                            <img 
                                src={URL.createObjectURL(logoPreview)} 
                                alt="Logo Preview" 
                                className="w-full h-full object-contain"
                            />
                        ) : logoPath ? (
                            <img 
                                src={`/storage/${logoPath}`} 
                                alt="Current Logo" 
                                className="w-full h-full object-contain"
                            />
                        ) : (
                            <Image className="w-8 h-8 text-gray-400" />
                        )}
                    </div>
                    <div className="flex-1">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="hidden"
                            id="logo-upload"
                        />
                        <label
                            htmlFor="logo-upload"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg cursor-pointer hover:bg-emerald-700 transition-colors"
                        >
                            <Upload className="w-4 h-4" />
                            Upload Logo
                        </label>
                        <p className="text-xs text-gray-500 mt-2">
                            Recommended: 200x200px, Max 2MB (PNG, JPG, SVG)
                        </p>
                    </div>
                </div>
            </div>
        );
    };

    const renderFaviconUpload = () => {
        const faviconPath = data['general.favicon_path'] ?? '';
        
        return (
            <div className="space-y-3">
                <label className="form-label">Favicon</label>
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-slate-800">
                        {faviconPreview ? (
                            <img 
                                src={URL.createObjectURL(faviconPreview)} 
                                alt="Favicon Preview" 
                                className="w-full h-full object-contain"
                            />
                        ) : faviconPath ? (
                            <img 
                                src={`/storage/${faviconPath}`} 
                                alt="Current Favicon" 
                                className="w-full h-full object-contain"
                            />
                        ) : (
                            <Image className="w-6 h-6 text-gray-400" />
                        )}
                    </div>
                    <div className="flex-1">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFaviconUpload}
                            className="hidden"
                            id="favicon-upload"
                        />
                        <label
                            htmlFor="favicon-upload"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg cursor-pointer hover:bg-emerald-700 transition-colors"
                        >
                            <Upload className="w-4 h-4" />
                            Upload Favicon
                        </label>
                        <p className="text-xs text-gray-500 mt-2">
                            Recommended: 32x32px or 16x16px (ICO, PNG)
                        </p>
                    </div>
                </div>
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

                <form onSubmit={submit} encType="multipart/form-data">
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
                             
                                    {activeGroup === 'general' && (
                                        <>
                                            {renderLogoUpload()}
                                            {renderFaviconUpload()}
                                            <div className="border-t border-gray-200 dark:border-slate-700 pt-5"></div>
                                        </>
                                    )}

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