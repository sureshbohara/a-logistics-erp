import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Building2, Save, ArrowLeft, Loader2, Image as ImageIcon } from 'lucide-react';

import { TENANT_STATUS_OPTIONS, TIMEZONE_OPTIONS } from '@/constants/options';

export default function TenantForm({ tenant, currencies, countries }) {
    const isEdit = !!tenant;
    const [showLogo, setShowLogo] = useState(tenant?.logo_url ?? '');

    const { data, setData, post, put, processing, errors } = useForm({
        name: tenant?.name ?? '',
        code: tenant?.code ?? '',
        legal_name: tenant?.legal_name ?? '',
        registration_number: tenant?.registration_number ?? '',
        pan_number: tenant?.pan_number ?? '',
        vat_number: tenant?.vat_number ?? '',
        email: tenant?.email ?? '',
        phone: tenant?.phone ?? '',
        address: tenant?.address ?? '',
        country: tenant?.country ?? 'Nepal', 
        logo_url: tenant?.logo_url ?? '',
        timezone: tenant?.timezone ?? 'Asia/Kathmandu',
        base_currency_id: tenant?.base_currency_id ?? '',
        status: tenant?.status ?? 'active',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('tenants.update', tenant.id) : route('tenants.store');
        method(url, { preserveScroll: true });
    };

    const handleLogoChange = (url) => {
        setData('logo_url', url);
        setShowLogo(url);
    };

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard') },
        { label: 'Tenants', href: route('tenants.index') },
    ];


    const countryOptions = countries?.map(c => ({ value: c.country_name, label: c.country_name })) || [];

    return (
        <AppLayout title={isEdit ? 'Edit Tenant' : 'Create Tenant'}>
            <Head title={isEdit ? 'Edit Tenant' : 'Create Tenant'} />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle={isEdit ? 'Edit Tenant' : 'Create Tenant'} breadcrumbItems={breadcrumbItems} />
                    <Link href={route('tenants.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Go Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                    
                        <div className="lg:col-span-2">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 pb-3 border-b border-gray-200 dark:border-slate-700 flex items-center gap-3">
                                    <Building2 className="w-5 h-5 text-emerald-600" />
                                    Organization Details
                                </h2>

                                <div className="space-y-6">
                                  
                                    <div className="space-y-4">
                                        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Basic Information</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <FormInput label="Organization Name" name="name" value={data.name} onChange={v => setData('name', v)} error={errors.name} required placeholder="e.g., Global Logistics Pvt Ltd" />
                                            <FormInput label="Short Code" name="code" value={data.code} onChange={v => setData('code', v)} error={errors.code} required placeholder="e.g., GL-001" />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <FormInput label="Legal Name" name="legal_name" value={data.legal_name} onChange={v => setData('legal_name', v)} error={errors.legal_name} placeholder="Registered legal name" />
                                            <FormInput label="Registration Number" name="registration_number" value={data.registration_number} onChange={v => setData('registration_number', v)} error={errors.registration_number} placeholder="Company reg. number" />
                                        </div>
                                        
                            
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <FormInput label="PAN Number" name="pan_number" value={data.pan_number} onChange={v => setData('pan_number', v)} error={errors.pan_number} placeholder="PAN" />
                                            <FormInput label="VAT Number" name="vat_number" value={data.vat_number} onChange={v => setData('vat_number', v)} error={errors.vat_number} placeholder="VAT" />
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-200 dark:border-slate-700"></div>

                       
                                    <div className="space-y-4">
                                        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Contact Information</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <FormInput label="Email Address" name="email" type="email" value={data.email} onChange={v => setData('email', v)} error={errors.email} placeholder="contact@company.com" />
                                            <FormInput label="Phone Number" name="phone" value={data.phone} onChange={v => setData('phone', v)} error={errors.phone} placeholder="+977-1-XXXXXXX" />
                                        </div>
                                        <FormInput label="Address" name="address" type="textarea" rows={3} value={data.address} onChange={v => setData('address', v)} error={errors.address} placeholder="Full office address..." />
                                    </div>
                                </div>
                            </div>
                        </div>

                      
                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-6">
                                
                                {/* System Settings */}
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                        System Settings
                                    </h2>
                                    <div className="space-y-4">
                                        <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={TENANT_STATUS_OPTIONS} required />
                                        
                               
                                        <FormInput 
                                            label="Country" 
                                            name="country" 
                                            type="select" 
                                            value={data.country} 
                                            onChange={v => setData('country', v)} 
                                            error={errors.country} 
                                            options={countryOptions} 
                                            placeholder="Select Country"
                                        />

                                        <FormInput label="Timezone" name="timezone" type="select" value={data.timezone} onChange={v => setData('timezone', v)} error={errors.timezone} options={TIMEZONE_OPTIONS} />
                                        <FormInput 
                                            label="Base Currency" 
                                            name="base_currency_id" 
                                            type="select" 
                                            value={data.base_currency_id} 
                                            onChange={v => setData('base_currency_id', v)} 
                                            error={errors.base_currency_id} 
                                            options={currencies?.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` })) || []} 
                                        />
                                    </div>
                                </div>

                            

                
                                <div>
                                 
                                    <div className="space-y-4">
                                        <FormInput label="Logo URL" name="logo_url" value={data.logo_url} onChange={handleLogoChange} error={errors.logo_url} placeholder="https://example.com/logo.png" />
                                        
                                        <div>
                                            <label className="labelClass">Preview</label>
                                            <div className="h-24 flex items-center justify-center bg-gray-50 dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
                                                {showLogo ? (
                                                    <img src={showLogo} alt="Logo Preview" className="h-full w-auto object-contain p-2" />
                                                ) : (
                                                    <div className="text-center">
                                                        <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-1" />
                                                        <span className="text-xs text-gray-500">No logo</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700"></div>

                     
                                <div className="space-y-3">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="w-5 h-5 mr-2" /> {isEdit ? 'Update Tenant' : 'Create Tenant'}</>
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