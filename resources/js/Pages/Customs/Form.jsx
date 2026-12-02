import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { FileCheck, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { CUSTOMS_STATUS_OPTIONS, DECLARATION_TYPES } from '@/constants/options';
import { formatDate } from '@/utils/date'; 

export default function CustomsForm({ customsCase, jobs = [], customers = [], shipments = [], branches = [], countries = [], employees = [] }) {
    const isEdit = !!customsCase;

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: customsCase?.branch_id ?? '',
        case_number: customsCase?.case_number ?? '',
        job_id: customsCase?.job_id ?? '',
        shipment_id: customsCase?.shipment_id ?? '',
        customer_id: customsCase?.customer_id ?? '',
        declaration_number: customsCase?.declaration_number ?? '',
        declaration_type: customsCase?.declaration_type ?? 'import',
        customs_office: customsCase?.customs_office ?? '',
        country_id: customsCase?.country_id ?? '',
        
  
        arrival_date: formatDate(customsCase?.arrival_date),
        declaration_date: formatDate(customsCase?.declaration_date),
        clearance_date: formatDate(customsCase?.clearance_date),
        
        status: customsCase?.status ?? 'draft',
        assigned_employee_id: customsCase?.assigned_employee_id ?? '',
        remarks: customsCase?.remarks ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('customs.cases.update', customsCase.id) : route('customs.cases.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Customs Case' : 'New Customs Case'}>
            <Head title={isEdit ? 'Edit Customs Case' : 'New Customs Case'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Operations" subTitle={isEdit ? 'Edit Case' : 'New Case'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Customs', href: route('customs.cases.index') }, 
                    ]} />
                    <Link href={route('customs.cases.index')}>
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
                                    <FileCheck className="w-5 h-5 text-blue-600" /> Case Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Case Number" name="case_number" value={data.case_number} onChange={v => setData('case_number', v.toUpperCase())} error={errors.case_number} placeholder="Auto-generated if blank" />
                                    <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={CUSTOMS_STATUS_OPTIONS} required />
                                    <FormInput label="Customer" name="customer_id" type="select" value={data.customer_id} onChange={v => setData('customer_id', v)} error={errors.customer_id} options={customers} required />
                                    <FormInput label="Job" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={jobs} required />
                                    <FormInput label="Shipment (optional)" name="shipment_id" type="select" value={data.shipment_id} onChange={v => setData('shipment_id', v)} error={errors.shipment_id} options={shipments} />
                                    <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required />
                                </div>
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Declaration</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Declaration Number" name="declaration_number" value={data.declaration_number} onChange={v => setData('declaration_number', v)} error={errors.declaration_number} placeholder="e.g., DEC-2026-001" />
                                    <FormInput label="Declaration Type" name="declaration_type" type="select" value={data.declaration_type} onChange={v => setData('declaration_type', v)} error={errors.declaration_type} options={DECLARATION_TYPES} required />
                                    <FormInput label="Customs Office" name="customs_office" value={data.customs_office} onChange={v => setData('customs_office', v)} error={errors.customs_office} placeholder="e.g., Birgunj Customs" />
                                    <FormInput label="Country" name="country_id" type="select" value={data.country_id} onChange={v => setData('country_id', v)} error={errors.country_id} options={countries} required />
                                </div>
                                <div className="mt-4">
                                    <FormInput label="Remarks" name="remarks" type="textarea" rows={3} value={data.remarks} onChange={v => setData('remarks', v)} error={errors.remarks} />
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4">Dates & Assignment</h2>
                                
                         
                                <FormInput label="Arrival Date" name="arrival_date" type="date" value={data.arrival_date} onChange={v => setData('arrival_date', v)} error={errors.arrival_date} />
                                <FormInput label="Declaration Date" name="declaration_date" type="date" value={data.declaration_date} onChange={v => setData('declaration_date', v)} error={errors.declaration_date} />
                                <FormInput label="Clearance Date" name="clearance_date" type="date" value={data.clearance_date} onChange={v => setData('clearance_date', v)} error={errors.clearance_date} />
                                
                                <FormInput label="Assigned Employee" name="assigned_employee_id" type="select" value={data.assigned_employee_id} onChange={v => setData('assigned_employee_id', v)} error={errors.assigned_employee_id} options={employees} />

                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Case' : 'Create Case'}</>}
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