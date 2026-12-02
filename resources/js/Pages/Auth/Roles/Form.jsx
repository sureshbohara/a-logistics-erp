import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Shield, Save, ArrowLeft, Check, CheckSquare, Square, MinusSquare } from 'lucide-react';

export default function RoleForm({ role, groupedPermissions }) {
    const isEdit = !!role;

    const { data, setData, post, put, processing, errors } = useForm({
        role_name: role?.role_name ?? '',
        role_code: role?.role_code ?? '',
        description: role?.description ?? '',
        is_active: role?.is_active ?? true,
        permissions: role?.permissions ? role.permissions.map(p => p.id) : [],
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('roles.update', role.id) : route('roles.store');
        method(url, { preserveScroll: true });
    };

    const togglePermission = (permId) => {
        const current = data.permissions || [];
        if (current.includes(permId)) {
            setData('permissions', current.filter(id => id !== permId));
        } else {
            setData('permissions', [...current, permId]);
        }
    };

    const toggleModule = (permissionsInModule) => {
        const moduleIds = permissionsInModule.map(p => p.id);
        const current = data.permissions || [];
        

        const allSelected = moduleIds.every(id => current.includes(id));
        if (allSelected) {
            setData('permissions', current.filter(id => !moduleIds.includes(id)));
        } else {
            const newPermissions = [...new Set([...current, ...moduleIds])];
            setData('permissions', newPermissions);
        }
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard') },
        { label: 'Roles', href: route('roles.index') },
    ];

    return (
        <AppLayout title={isEdit ? 'Edit Role' : 'Create Role'}>
            <Head title={isEdit ? 'Edit Role' : 'Create Role'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle={isEdit ? 'Edit Role' : 'Create Role'} breadcrumbItems={breadcrumbItems} />
                    <Link href={route('roles.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List
                        </Button>
                    </Link>
                </div>
                
                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                  
                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-24">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 pb-2 border-b border-gray-200 dark:border-slate-700 flex items-center">
                                    <Shield className="w-5 h-5 mr-2 text-emerald-600" /> Role Details
                                </h2>
                                <div className="space-y-5">
                                    <FormInput 
                                        name="role_name" label="Role Name" value={data.role_name} 
                                        onChange={(v) => setData('role_name', v)} error={errors.role_name} 
                                        placeholder="e.g., Branch Manager" required 
                                    />
                                    <FormInput 
                                        name="role_code" label="Role Code" value={data.role_code} 
                                        onChange={(v) => setData('role_code', v)} error={errors.role_code} 
                                        placeholder="e.g., branch_manager" required 
                                    />
                                    <FormInput 
                                        name="description" label="Description" type="textarea" rows={3}
                                        value={data.description} onChange={(v) => setData('description', v)} 
                                        error={errors.description} placeholder="Brief description of this role..." 
                                    />
                                    
                                    <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                        <label className="flex items-center justify-between cursor-pointer mb-4">
                                            <div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">Active</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Can be assigned to users</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={data.is_active}
                                                onChange={e => setData('is_active', e.target.checked)}
                                                className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                            />
                                        </label>

                                        <Button type="submit" isLoading={processing} className="w-full">
                                            {processing ? 'Processing...' : <><Save className="w-5 h-5 mr-2" /> {isEdit ? 'Update Role' : 'Create Role'}</>}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                      
                        <div className="lg:col-span-2">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 pb-2 border-b border-gray-200 dark:border-slate-700 flex items-center">
                                    <Check className="w-5 h-5 mr-2 text-emerald-600" /> Assign Permissions
                                </h2>
                                
                                <div className="space-y-4">
                                    {Object.entries(groupedPermissions || {}).map(([module, permissions]) => {
                                        const moduleIds = permissions.map(p => p.id);
                                        const current = data.permissions || [];
                                        const allSelected = moduleIds.length > 0 && moduleIds.every(id => current.includes(id));
                                        const someSelected = moduleIds.some(id => current.includes(id)) && !allSelected;

                                        return (
                                            <div key={module} className="bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
                                                <div 
                                                    onClick={() => toggleModule(permissions)}
                                                    className="flex items-center justify-between px-4 py-3 bg-gray-100 dark:bg-slate-800 cursor-pointer hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        {allSelected ? (
                                                            <CheckSquare className="w-5 h-5 text-emerald-600" />
                                                        ) : someSelected ? (
                                                            <MinusSquare className="w-5 h-5 text-amber-500" />
                                                        ) : (
                                                            <Square className="w-5 h-5 text-gray-400" />
                                                        )}
                                                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider">
                                                            {module.replace(/_/g, ' ')}
                                                        </h3>
                                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                                            ({current.filter(id => moduleIds.includes(id)).length}/{moduleIds.length})
                                                        </span>
                                                    </div>
                                                    <button type="button" className="text-xs text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 font-medium">
                                                        {allSelected ? 'Deselect All' : 'Select All'}
                                                    </button>
                                                </div>

                                                <div className="p-4">
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                                        {permissions.map((perm) => (
                                                            <label key={perm.id} className="flex items-center space-x-2 cursor-pointer group">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={current.includes(perm.id)}
                                                                    onChange={() => togglePermission(perm.id)}
                                                                    className="w-4 h-4 text-emerald-600 border-gray-300 dark:border-slate-600 rounded focus:ring-emerald-500 dark:bg-slate-800"
                                                                />
                                                                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white capitalize transition-colors">
                                                                    {perm.permission_name.replace(/_/g, ' ')}
                                                                </span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}