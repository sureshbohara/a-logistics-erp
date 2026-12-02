
import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';

import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

import {
    Truck,
    Save,
    ArrowLeft,
    Loader2,
    Settings,
    FileText,
    User,
} from 'lucide-react';

import {
    VEHICLE_TYPES,
    OWNERSHIP_TYPES,
    VEHICLE_CATEGORIES,
    VEHICLE_STATUS_OPTIONS,
} from '@/constants/options';


const formatDate = (date) => {
    if (!date) return '';

    return String(date).slice(0, 10);
};


export default function VehicleForm({ vehicle, branches = [] }) {

    const isEdit = !!vehicle;

    const { data, setData, post, put, processing, errors } = useForm({

        // Basic Information
        branch_id: vehicle?.branch_id ?? '',
        vehicle_number: vehicle?.vehicle_number ?? '',
        vehicle_type: vehicle?.vehicle_type ?? 'truck',
        vehicle_category: vehicle?.vehicle_category ?? '',
        brand: vehicle?.brand ?? '',
        model: vehicle?.model ?? '',
        manufacture_year: vehicle?.manufacture_year ?? '',
        ownership_type: vehicle?.ownership_type ?? 'owned',

        // Capacity & Technical
        chassis_number: vehicle?.chassis_number ?? '',
        engine_number: vehicle?.engine_number ?? '',
        capacity_kg: vehicle?.capacity_kg ?? '',
        capacity_cbm: vehicle?.capacity_cbm ?? '',

        // Documents & Expiry
        registration_date: formatDate(vehicle?.registration_date),
        registration_expiry: formatDate(vehicle?.registration_expiry),
        insurance_expiry: formatDate(vehicle?.insurance_expiry),
        fitness_certificate_expiry: formatDate(vehicle?.fitness_certificate_expiry),

        // Owner Details
        owner_name: vehicle?.owner_name ?? '',
        owner_contact: vehicle?.owner_contact ?? '',

        // Status & Remarks
        status: vehicle?.status ?? 'active',
        remarks: vehicle?.remarks ?? '',
    });


    // Submit Form
    const submit = (e) => {
        e.preventDefault();

        const method = isEdit ? put : post;

        const url = isEdit
            ? route('transport.vehicles.update', vehicle.id)
            : route('transport.vehicles.store');

        method(url, data, {
            preserveScroll: true,
        });
    };


    return (
        <AppLayout title={isEdit ? 'Edit Vehicle' : 'New Vehicle'}>

            <Head title={isEdit ? 'Edit Vehicle' : 'New Vehicle'} />

            <div className="space-y-3">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb
                        title="Transport"
                        subTitle={isEdit ? 'Edit Vehicle' : 'New Vehicle'}
                        breadcrumbItems={[
                            {
                                label: 'Dashboard',
                                href: route('dashboard'),
                            },
                            {
                                label: 'Vehicles',
                                href: route('transport.vehicles.index'),
                            },
                        ]}
                    />

                    <Link href={route('transport.vehicles.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" />
                            Back
                        </Button>
                    </Link>

                </div>


                {/* Form */}
                <form onSubmit={submit}>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* LEFT SIDE - VEHICLE INFORMATION */}
                        <div className="lg:col-span-2">

                            <div className="card p-6 space-y-7">

                                {/* Basic Information */}
                                <div>

                                    <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-gray-900 dark:text-white">

                                        <Truck className="w-5 h-5 text-blue-600" />

                                        Basic Information

                                    </h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                        <FormInput
                                            label="Vehicle Number *"
                                            name="vehicle_number"
                                            value={data.vehicle_number}
                                            onChange={v => setData('vehicle_number', v.toUpperCase())}
                                            error={errors.vehicle_number}
                                            required
                                            placeholder="e.g., BA 1 J 1234"
                                        />

                                        <FormInput
                                            label="Branch *"
                                            name="branch_id"
                                            type="select"
                                            value={data.branch_id}
                                            onChange={v => setData('branch_id', v)}
                                            error={errors.branch_id}
                                            options={branches}
                                            required
                                            placeholder="Select branch"
                                        />

                                        <FormInput
                                            label="Vehicle Type *"
                                            name="vehicle_type"
                                            type="select"
                                            value={data.vehicle_type}
                                            onChange={v => setData('vehicle_type', v)}
                                            error={errors.vehicle_type}
                                            options={VEHICLE_TYPES}
                                            required
                                            placeholder="Select vehicle type"
                                        />

                                        <FormInput
                                            label="Vehicle Category"
                                            name="vehicle_category"
                                            type="select"
                                            value={data.vehicle_category}
                                            onChange={v => setData('vehicle_category', v)}
                                            error={errors.vehicle_category}
                                            options={VEHICLE_CATEGORIES}
                                            placeholder="Select vehicle category"
                                        />

                                        <FormInput
                                            label="Brand"
                                            name="brand"
                                            value={data.brand}
                                            onChange={v => setData('brand', v)}
                                            error={errors.brand}
                                            placeholder="e.g., Tata, Ashok Leyland"
                                        />

                                        <FormInput
                                            label="Model"
                                            name="model"
                                            value={data.model}
                                            onChange={v => setData('model', v)}
                                            error={errors.model}
                                            placeholder="e.g., 1109, 4831"
                                        />

                                        <FormInput
                                            label="Manufacture Year"
                                            name="manufacture_year"
                                            type="number"
                                            value={data.manufacture_year}
                                            onChange={v => setData('manufacture_year', v)}
                                            error={errors.manufacture_year}
                                            placeholder="e.g., 2022"
                                        />

                                        <FormInput
                                            label="Ownership Type *"
                                            name="ownership_type"
                                            type="select"
                                            value={data.ownership_type}
                                            onChange={v => setData('ownership_type', v)}
                                            error={errors.ownership_type}
                                            options={OWNERSHIP_TYPES}
                                            required
                                            placeholder="Select ownership type"
                                        />

                                    </div>

                                </div>


                                {/* Divider */}
                                <div className="border-t border-gray-200 dark:border-slate-700" />


                                {/* Capacity & Technical */}
                                <div>

                                    <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-gray-900 dark:text-white">

                                        <Settings className="w-5 h-5 text-blue-600" />

                                        Capacity & Technical

                                    </h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                        <FormInput
                                            label="Chassis Number"
                                            name="chassis_number"
                                            value={data.chassis_number}
                                            onChange={v => setData('chassis_number', v.toUpperCase())}
                                            error={errors.chassis_number}
                                            placeholder="Enter chassis number"
                                        />

                                        <FormInput
                                            label="Engine Number"
                                            name="engine_number"
                                            value={data.engine_number}
                                            onChange={v => setData('engine_number', v.toUpperCase())}
                                            error={errors.engine_number}
                                            placeholder="Enter engine number"
                                        />

                                        <FormInput
                                            label="Capacity (kg)"
                                            name="capacity_kg"
                                            type="number"
                                            step="0.01"
                                            value={data.capacity_kg}
                                            onChange={v => setData('capacity_kg', v)}
                                            error={errors.capacity_kg}
                                            placeholder="e.g., 5000"
                                        />

                                        <FormInput
                                            label="Capacity (CBM)"
                                            name="capacity_cbm"
                                            type="number"
                                            step="0.001"
                                            value={data.capacity_cbm}
                                            onChange={v => setData('capacity_cbm', v)}
                                            error={errors.capacity_cbm}
                                            placeholder="e.g., 25.5"
                                        />

                                    </div>

                                </div>


                                {/* Divider */}
                                <div className="border-t border-gray-200 dark:border-slate-700" />


                                {/* Documents & Expiry */}
                                <div>

                                    <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-gray-900 dark:text-white">

                                        <FileText className="w-5 h-5 text-blue-600" />

                                        Documents & Expiry

                                    </h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                        <FormInput
                                            label="Registration Date"
                                            name="registration_date"
                                            type="date"
                                            value={data.registration_date}
                                            onChange={v => setData('registration_date', v)}
                                            error={errors.registration_date}
                                            placeholder="Select registration date"
                                        />

                                        <FormInput
                                            label="Registration Expiry"
                                            name="registration_expiry"
                                            type="date"
                                            value={data.registration_expiry}
                                            onChange={v => setData('registration_expiry', v)}
                                            error={errors.registration_expiry}
                                            placeholder="Select registration expiry"
                                        />

                                        <FormInput
                                            label="Insurance Expiry"
                                            name="insurance_expiry"
                                            type="date"
                                            value={data.insurance_expiry}
                                            onChange={v => setData('insurance_expiry', v)}
                                            error={errors.insurance_expiry}
                                            placeholder="Select insurance expiry"
                                        />

                                        <FormInput
                                            label="Fitness Certificate Expiry"
                                            name="fitness_certificate_expiry"
                                            type="date"
                                            value={data.fitness_certificate_expiry}
                                            onChange={v => setData('fitness_certificate_expiry', v)}
                                            error={errors.fitness_certificate_expiry}
                                            placeholder="Select fitness certificate expiry"
                                        />

                                    </div>

                                </div>


                                {/* Owner Details - Conditional */}
                                {data.ownership_type !== 'owned' && (

                                    <>
                                        <div className="border-t border-gray-200 dark:border-slate-700" />

                                        <div>

                                            <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-gray-900 dark:text-white">

                                                <User className="w-5 h-5 text-blue-600" />

                                                Owner Details

                                            </h2>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                                <FormInput
                                                    label="Owner Name"
                                                    name="owner_name"
                                                    value={data.owner_name}
                                                    onChange={v => setData('owner_name', v)}
                                                    error={errors.owner_name}
                                                    placeholder="Enter owner name"
                                                />

                                                <FormInput
                                                    label="Owner Contact"
                                                    name="owner_contact"
                                                    value={data.owner_contact}
                                                    onChange={v => setData('owner_contact', v)}
                                                    error={errors.owner_contact}
                                                    placeholder="e.g., +977-98XXXXXXXX"
                                                />

                                            </div>

                                        </div>
                                    </>

                                )}

                            </div>

                        </div>


                        {/* RIGHT SIDE - STATUS & REMARKS */}
                        <div className="lg:col-span-1">

                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">

                                <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                                    Status & Remarks
                                </h2>

                                <FormInput
                                    label="Status *"
                                    name="status"
                                    type="select"
                                    value={data.status}
                                    onChange={v => setData('status', v)}
                                    error={errors.status}
                                    options={VEHICLE_STATUS_OPTIONS}
                                    required
                                    placeholder="Select vehicle status"
                                />

                                <FormInput
                                    label="Remarks"
                                    name="remarks"
                                    type="textarea"
                                    rows={5}
                                    value={data.remarks}
                                    onChange={v => setData('remarks', v)}
                                    error={errors.remarks}
                                    placeholder="Enter additional remarks or notes..."
                                />


                                {/* Submit Button */}
                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">

                                    <Button
                                        type="submit"
                                        isLoading={processing}
                                        className="w-full"
                                    >

                                        {processing ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-4 h-4 mr-2" />
                                                {isEdit ? 'Update Vehicle' : 'Create Vehicle'}
                                            </>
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
