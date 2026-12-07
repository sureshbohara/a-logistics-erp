import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { TrendingUp, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { LEAD_STATUS_OPTIONS, LEAD_SOURCES } from '@/constants/options';

export default function LeadForm({ lead, branches = [], currencies = [], employees = [] }) {
    const isEdit = !!lead;

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: lead?.branch_id ?? '',
        name: lead?.name ?? '',
        company_name: lead?.company_name ?? '',
        email: lead?.email ?? '',
        phone: lead?.phone ?? '',
        source: lead?.source ?? '',
        status: lead?.status ?? 'new',
        estimated_value: lead?.estimated_value ?? '',
        currency_id: lead?.currency_id ?? '',
        assigned_to: lead?.assigned_to ?? '',
        notes: lead?.notes ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('crm.leads.update', lead.id) : route('crm.leads.store');
        method(url, data, { preserveScroll: true });
    };

  
    const branchOptions = (branches ?? []).map((b) => ({
        value: b.value ?? b.id,
        label: b.label ?? b.branch_name,
    }));

    const currencyOptions = (currencies ?? []).map((c) => ({
        value: c.value ?? c.id,
        label: c.label ?? `${c.code} - ${c.name}`,
    }));

    const employeeOptions = (employees ?? []).map((e) => ({
        value: e.value ?? e.id,
        label: e.label ?? `${e.first_name} ${e.last_name}`,
    }));

    return (
        <AppLayout title={isEdit ? 'Edit Lead' : 'Create Lead'}>
            <Head title={isEdit ? 'Edit Lead' : 'Create Lead'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="CRM" subTitle={isEdit ? 'Edit Lead' : 'Create Lead'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Leads', href: route('crm.leads.index') },
                    ]} />
                    <Link href={route('crm.leads.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-purple-600" /> Lead Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Lead Name" name="name" value={data.name} onChange={v => setData('name', v)} error={errors.name} required placeholder="e.g., Ram Sharma" />
                                    <FormInput label="Company Name" name="company_name" value={data.company_name} onChange={v => setData('company_name', v)} error={errors.company_name} placeholder="e.g., ABC Pvt Ltd" />
                                    <FormInput label="Email" name="email" type="email" value={data.email} onChange={v => setData('email', v)} error={errors.email} placeholder="ram@abc.com" />
                                    <FormInput label="Phone" name="phone" value={data.phone} onChange={v => setData('phone', v)} error={errors.phone} required placeholder="98XXXXXXXX" />
                                    <FormInput label="Source" name="source" type="select" value={data.source} onChange={v => setData('source', v)} error={errors.source} options={LEAD_SOURCES} />
                                    <FormInput label="Estimated Value" name="estimated_value" type="number" value={data.estimated_value} onChange={v => setData('estimated_value', v)} error={errors.estimated_value} />
                                </div>
                                <div className="mt-4">
                                    <FormInput label="Notes" name="notes" type="textarea" rows={3} value={data.notes} onChange={v => setData('notes', v)} error={errors.notes} placeholder="Additional details..." />
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24">
                                <h2 className="text-lg font-semibold mb-5">Assignment</h2>
                                <div className="space-y-4">
                                    <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={LEAD_STATUS_OPTIONS} required />
                                    <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencyOptions} />
                                    <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branchOptions} />
                                    <FormInput label="Assigned To" name="assigned_to" type="select" value={data.assigned_to} onChange={v => setData('assigned_to', v)} error={errors.assigned_to} options={employeeOptions} />
                                </div>
                                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Lead' : 'Create Lead'}</>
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