import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Briefcase, Save, ArrowLeft, Loader2, Info } from 'lucide-react';
import { JOB_STATUS_OPTIONS, JOB_PRIORITIES, SHIPMENT_MODES, SERVICE_TYPES } from '@/constants/options';
import { formatDate } from '@/Utils/date'; 

export default function JobForm({ job = null, customers = [], branches = [], currencies = [], countries = [], employees = [] }) {
    const isEdit = !!job;
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: job?.branch_id ?? '',
        job_number: job?.job_number ?? '',
        customer_id: job?.customer_id ?? '',
        service_type: job?.service_type ?? '',
        job_title: job?.job_title ?? '',
        description: job?.description ?? '',
        origin_country_id: job?.origin_country_id ?? '',
        destination_country_id: job?.destination_country_id ?? '',
        origin_address: job?.origin_address ?? '',
        destination_address: job?.destination_address ?? '',
        shipment_mode: job?.shipment_mode ?? '',
        priority: job?.priority ?? 'medium',
        assigned_employee_id: job?.assigned_employee_id ?? '',
        sales_person_id: job?.sales_person_id ?? '',
        estimated_revenue: job?.estimated_revenue ?? 0,
        estimated_cost: job?.estimated_cost ?? 0,
        currency_id: job?.currency_id ?? '',
        

        job_date: job?.job_date ? formatDate(job.job_date) : today,
        expected_completion_date: job?.expected_completion_date ? formatDate(job.expected_completion_date) : '',
        
        status: job?.status ?? 'draft',
        remarks: job?.remarks ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('jobs.update', job.id) : route('jobs.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Job' : 'Create Job'}>
            <Head title={isEdit ? 'Edit Job' : 'Create Job'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Operations" subTitle={isEdit ? 'Edit Job' : 'Create Job'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Jobs', href: route('jobs.index') },
                    ]} />
                    <Link href={route('jobs.index')}>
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
                                    <Briefcase className="w-5 h-5 text-blue-600" /> Job Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Job Number" name="job_number" value={data.job_number} onChange={v => setData('job_number', v.toUpperCase())} error={errors.job_number} placeholder="Auto-generated if blank" />
                                    <FormInput label="Customer" name="customer_id" type="select" value={data.customer_id} onChange={v => setData('customer_id', v)} error={errors.customer_id} options={customers} required placeholder="Select customer" />
                                    <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required placeholder="Select branch" />
                                    <FormInput label="Job Title" name="job_title" value={data.job_title} onChange={v => setData('job_title', v)} error={errors.job_title} required placeholder="e.g., Shipment to Dubai" />
                                    <FormInput label="Service Type" name="service_type" type="select" value={data.service_type} onChange={v => setData('service_type', v)} error={errors.service_type} options={SERVICE_TYPES} required placeholder="Select service" />
                                    <FormInput label="Shipment Mode" name="shipment_mode" type="select" value={data.shipment_mode} onChange={v => setData('shipment_mode', v)} error={errors.shipment_mode} options={SHIPMENT_MODES} placeholder="Select mode" />
                                    <FormInput label="Priority" name="priority" type="select" value={data.priority} onChange={v => setData('priority', v)} error={errors.priority} options={JOB_PRIORITIES} required />
                                    <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={JOB_STATUS_OPTIONS} required />
                                </div>
                                <div className="mt-4">
                                    <FormInput label="Description" name="description" type="textarea" rows={3} value={data.description} onChange={v => setData('description', v)} error={errors.description} placeholder="Job details..." />
                                </div>
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Route Details</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Origin Country" name="origin_country_id" type="select" value={data.origin_country_id} onChange={v => setData('origin_country_id', v)} error={errors.origin_country_id} options={countries} placeholder="Select country" />
                                    <FormInput label="Destination Country" name="destination_country_id" type="select" value={data.destination_country_id} onChange={v => setData('destination_country_id', v)} error={errors.destination_country_id} options={countries} placeholder="Select country" />
                                    <FormInput label="Origin Address" name="origin_address" type="textarea" rows={2} value={data.origin_address} onChange={v => setData('origin_address', v)} error={errors.origin_address} placeholder="Pickup address..." />
                                    <FormInput label="Destination Address" name="destination_address" type="textarea" rows={2} value={data.destination_address} onChange={v => setData('destination_address', v)} error={errors.destination_address} placeholder="Delivery address..." />
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4">Settings</h2>
                                <FormInput label="Job Date" name="job_date" type="date" value={data.job_date} onChange={v => setData('job_date', v)} error={errors.job_date} required />
                                <FormInput label="Expected Completion" name="expected_completion_date" type="date" value={data.expected_completion_date} onChange={v => setData('expected_completion_date', v)} error={errors.expected_completion_date} />
                                <FormInput label="Assigned Employee" name="assigned_employee_id" type="select" value={data.assigned_employee_id} onChange={v => setData('assigned_employee_id', v)} error={errors.assigned_employee_id} options={employees} placeholder="Select employee" />
                                <FormInput label="Sales Person" name="sales_person_id" type="select" value={data.sales_person_id} onChange={v => setData('sales_person_id', v)} error={errors.sales_person_id} options={employees} placeholder="Select sales person" />
                                <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required placeholder="Select currency" />
                                <FormInput label="Estimated Revenue" name="estimated_revenue" type="number" step="0.01" value={data.estimated_revenue} onChange={v => setData('estimated_revenue', v)} error={errors.estimated_revenue} placeholder="0.00" />
                                <FormInput label="Estimated Cost" name="estimated_cost" type="number" step="0.01" value={data.estimated_cost} onChange={v => setData('estimated_cost', v)} error={errors.estimated_cost} placeholder="0.00" />
                                <FormInput label="Remarks" name="remarks" type="textarea" rows={3} value={data.remarks} onChange={v => setData('remarks', v)} error={errors.remarks} placeholder="Internal notes..." />

                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Job' : 'Create Job'}</>}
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