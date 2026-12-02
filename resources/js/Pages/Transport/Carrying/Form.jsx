import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Package, Save, ArrowLeft, Loader2, MapPin, Calendar } from 'lucide-react';

const OPERATION_TYPES = [
    { value: 'loading', label: 'Loading' },
    { value: 'unloading', label: 'Unloading' },
    { value: 'shifting', label: 'Shifting' },
    { value: 'stacking', label: 'Stacking' },
    { value: 'palletizing', label: 'Palletizing' },
];

const STATUS_OPTIONS = [
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
];


export default function CarryingForm({ 
    carryingOperation, 
    branches = [], 
    departments = [], 
    vehicles = [], 
    jobs = [], 
    shipments = [],
    locations = [] 
}) {
    const isEdit = !!carryingOperation;

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: carryingOperation?.branch_id ?? '',
        carrying_number: carryingOperation?.carrying_number ?? '',
        job_id: carryingOperation?.job_id ?? '',
        shipment_id: carryingOperation?.shipment_id ?? '',
        cargo_description: carryingOperation?.cargo_description ?? '',
        package_count: carryingOperation?.package_count ?? '',
        total_weight: carryingOperation?.total_weight ?? '',
        total_volume_cbm: carryingOperation?.total_volume_cbm ?? '',
        
     
        origin: carryingOperation?.origin ?? '',
        destination: carryingOperation?.destination ?? '',
        
        assigned_team_id: carryingOperation?.assigned_team_id ?? '',
        assigned_vehicle_id: carryingOperation?.assigned_vehicle_id ?? '',
        start_date: carryingOperation?.start_date ? String(carryingOperation.start_date).slice(0, 16) : '',
        completion_date: carryingOperation?.completion_date ? String(carryingOperation.completion_date).slice(0, 16) : '',
        operation_type: carryingOperation?.operation_type ?? 'loading',
        status: carryingOperation?.status ?? 'scheduled',
        remarks: carryingOperation?.remarks ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('transport.carrying.update', carryingOperation.id) : route('transport.carrying.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit & Update Carrying Operation' : 'Create New Carrying Operation'}>
            <Head title={isEdit ? 'Edit & Update Carrying Operation' : 'Create New Carrying Operation'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Transport" subTitle={isEdit ? 'Edit & Update Operation' : 'Create New Operation'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Carrying', href: route('transport.carrying.index') },
                    ]} />
                    <Link href={route('transport.carrying.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        <div className="lg:col-span-2">
                            <div className="card p-6 space-y-8">
                                
                                <div>
                                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
                                        <Package className="w-5 h-5 text-purple-600" /> Operation Details
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput label="Carrying Number" name="carrying_number" value={data.carrying_number} onChange={v => setData('carrying_number', v.toUpperCase())} error={errors.carrying_number} placeholder="Auto-generated if blank" />
                                        <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required placeholder="Select branch" />
                                        <FormInput label="Operation Type" name="operation_type" type="select" value={data.operation_type} onChange={v => setData('operation_type', v)} error={errors.operation_type} options={OPERATION_TYPES} required placeholder="Select operation type" />
                                        <FormInput label="Job (Optional)" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={[{ value: '', label: '— None —' }, ...jobs]} placeholder="Select job" />
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700" />

                                <div>
                                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
                                        <MapPin className="w-5 h-5 text-purple-600" /> Route & Cargo
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        
                                      
                                        <FormInput 
                                            label="Origin" 
                                            name="origin" 
                                            type="select" 
                                            value={data.origin} 
                                            onChange={v => setData('origin', v)} 
                                            error={errors.origin} 
                                            options={locations} 
                                            required 
                                            placeholder="Select origin location" 
                                        />
                                        
                                  
                                        <FormInput 
                                            label="Destination" 
                                            name="destination" 
                                            type="select" 
                                            value={data.destination} 
                                            onChange={v => setData('destination', v)} 
                                            error={errors.destination} 
                                            options={locations} 
                                            required 
                                            placeholder="Select destination location" 
                                        />

                                        <FormInput label="Package Count" name="package_count" type="number" value={data.package_count} onChange={v => setData('package_count', v)} error={errors.package_count} placeholder="e.g., 50" />
                                        <FormInput label="Total Weight (kg)" name="total_weight" type="number" step="0.01" value={data.total_weight} onChange={v => setData('total_weight', v)} error={errors.total_weight} placeholder="e.g., 1500.50" />
                                        <FormInput label="Total Volume (CBM)" name="total_volume_cbm" type="number" step="0.001" value={data.total_volume_cbm} onChange={v => setData('total_volume_cbm', v)} error={errors.total_volume_cbm} placeholder="e.g., 12.500" />
                                        <FormInput label="Cargo Description" name="cargo_description" type="text" value={data.cargo_description} onChange={v => setData('cargo_description', v)} error={errors.cargo_description} placeholder="goods being carried..." />
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700" />

                                <div>
                                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
                                        <Calendar className="w-5 h-5 text-purple-600" /> Assignments & Timeline
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput label="Assigned Team (Optional)" name="assigned_team_id" type="select" value={data.assigned_team_id} onChange={v => setData('assigned_team_id', v)} error={errors.assigned_team_id} options={[{ value: '', label: '— None —' }, ...departments]} placeholder="Select department/team" />
                                        <FormInput label="Assigned Vehicle (Optional)" name="assigned_vehicle_id" type="select" value={data.assigned_vehicle_id} onChange={v => setData('assigned_vehicle_id', v)} error={errors.assigned_vehicle_id} options={[{ value: '', label: '— None —' }, ...vehicles]} placeholder="Select vehicle" />
                                        <FormInput label="Start Date" name="start_date" type="datetime-local" value={data.start_date} onChange={v => setData('start_date', v)} error={errors.start_date} />
                                        <FormInput label="Completion Date" name="completion_date" type="datetime-local" value={data.completion_date} onChange={v => setData('completion_date', v)} error={errors.completion_date} />
                                    </div>
                                </div>

                            </div>
                        </div>

                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Status & Remarks</h2>
                                <FormInput label="Shipment (Optional)" name="shipment_id" type="select" value={data.shipment_id} onChange={v => setData('shipment_id', v)} error={errors.shipment_id} options={[{ value: '', label: '— None —' }, ...shipments]} placeholder="Select shipment" />
                                <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={STATUS_OPTIONS} required placeholder="Select status" />
                                <FormInput label="Remarks" name="remarks" type="textarea" rows={4} value={data.remarks} onChange={v => setData('remarks', v)} error={errors.remarks} placeholder="Enter additional remarks or notes..." />

                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Operation' : 'Create Operation'}</>}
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