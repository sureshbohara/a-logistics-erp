import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Building2, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { BRANCH_TYPES } from '@/constants/options';


export default function BranchForm({ branch, managers, countries }) {
    const isEdit = !!branch;
    const { data, setData, post, put, processing, errors } = useForm({
        branch_name: branch?.branch_name ?? '', 
        branch_code: branch?.branch_code ?? '', 
        branch_type: branch?.branch_type ?? 'branch',
        email: branch?.email ?? '', 
        phone: branch?.phone ?? '', 
        address: branch?.address ?? '',
        city: branch?.city ?? '', 
        province: branch?.province ?? '', 
        country: branch?.country ?? 'Nepal',
        manager_id: branch?.manager_id ?? '', 
        is_head_office: branch?.is_head_office ?? false, 
        status: branch?.status ?? 'active',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('organization.branches.update', branch.id) : route('organization.branches.store');
        method(url, { preserveScroll: true });
    };

 
    const managerOptions = managers || [];
    const countryOptions = countries || [];

    return (
        <AppLayout title={isEdit ? 'Edit Branch' : 'Create Branch'}>
            <Head title={isEdit ? 'Edit Branch' : 'Create Branch'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Organization" subTitle={isEdit ? 'Edit Branch' : 'Create Branch'} breadcrumbItems={[
                        { label: 'Organization', href: route('dashboard') }, 
                        { label: 'Branches', href: route('organization.branches.index') }
                    ]} />
                    <Link href={route('organization.branches.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                   
                        <div className="lg:col-span-2">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-3">
                                    <Building2 className="w-5 h-5 text-emerald-600" /> Branch Information
                                </h2>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Branch Name" name="branch_name" value={data.branch_name} onChange={v => setData('branch_name', v)} error={errors.branch_name} required placeholder="e.g., Kathmandu Main Branch" />
                                    <FormInput label="Branch Code" name="branch_code" value={data.branch_code} onChange={v => setData('branch_code', v.toUpperCase())} error={errors.branch_code} required placeholder="e.g., KTM-01" />
                                    <FormInput label="Email" name="email" type="email" value={data.email} onChange={v => setData('email', v)} error={errors.email} placeholder="e.g., ktm@company.com" />
                                    <FormInput label="Phone" name="phone" value={data.phone} onChange={v => setData('phone', v)} error={errors.phone} placeholder="e.g., 01-4XXXXXX" />
                                    <FormInput label="City" name="city" value={data.city} onChange={v => setData('city', v)} error={errors.city} placeholder="e.g., Kathmandu" />
                                    <FormInput label="Province" name="province" value={data.province} onChange={v => setData('province', v)} error={errors.province} placeholder="e.g., Bagmati" />
                                </div>
                                
                                <div className="mt-4">
                                    <FormInput label="Address" name="address" type="textarea" rows={3} value={data.address} onChange={v => setData('address', v)} error={errors.address} placeholder="e.g., New Road, Kathmandu, Nepal" />
                                </div>
                            </div>
                        </div>

                    
                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-3">
                                    Settings & Management
                                </h2>
                                
                                <div className="space-y-4">
                              
                                    <FormInput 
                                        label="Country" 
                                        name="country" 
                                        type="select"
                                        value={data.country} 
                                        onChange={v => setData('country', v)} 
                                        error={errors.country} 
                                        options={countryOptions} 
                                        placeholder="Select a country"
                                    />

                                    <FormInput label="Branch Type" name="branch_type" type="select" value={data.branch_type} onChange={v => setData('branch_type', v)} error={errors.branch_type} options={BRANCH_TYPES} required />
                                    
                                    <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                        <input type="checkbox" checked={data.is_head_office} onChange={e => setData('is_head_office', e.target.checked)} className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 dark:border-slate-600" />
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Is Head Office?</span>
                                    </label>

                                    <FormInput label="Branch Manager" name="manager_id" type="select" value={data.manager_id} onChange={v => setData('manager_id', v)} error={errors.manager_id} options={managerOptions} placeholder="Select a manager" />
                                    
                                  
                                </div>

                                <div className="flex flex-col gap-3 mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Branch' : 'Create Branch'}</>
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