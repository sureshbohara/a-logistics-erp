import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Ship, Save, ArrowLeft, Loader2, Info } from 'lucide-react';
import { SHIPMENT_MODES, SHIPMENT_STATUS_OPTIONS } from '@/constants/options';

export default function ShipmentForm({ 
    shipment = null, jobs = [], customers = [], branches = [], currencies = [], countries = [], locations = [] 
}) {
    const isEdit = !!shipment;

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: shipment?.branch_id ?? '',
        shipment_number: shipment?.shipment_number ?? '',
        job_id: shipment?.job_id ?? '',
        shipment_mode: shipment?.shipment_mode ?? '',
        customer_id: shipment?.customer_id ?? '',
        shipper_name: shipment?.shipper_name ?? '',
        shipper_contact: shipment?.shipper_contact ?? '',
        shipper_address: shipment?.shipper_address ?? '',
        consignee_name: shipment?.consignee_name ?? '',
        consignee_contact: shipment?.consignee_contact ?? '',
        consignee_address: shipment?.consignee_address ?? '',
        origin_country_id: shipment?.origin_country_id ?? '',
        destination_country_id: shipment?.destination_country_id ?? '',
        origin_location_id: shipment?.origin_location_id ?? '',
        destination_location_id: shipment?.destination_location_id ?? '',
        origin_location_name: shipment?.origin_location_name ?? '',
        destination_location_name: shipment?.destination_location_name ?? '',
        cargo_description: shipment?.cargo_description ?? '',
        total_packages: shipment?.total_packages ?? '',
        gross_weight: shipment?.gross_weight ?? '',
        net_weight: shipment?.net_weight ?? '',
        chargeable_weight: shipment?.chargeable_weight ?? '',
        volume_cbm: shipment?.volume_cbm ?? '',
        incoterm: shipment?.incoterm ?? '',
        currency_id: shipment?.currency_id ?? (currencies[0]?.value ?? ''),
        declared_value: shipment?.declared_value ?? '',
        estimated_departure: shipment?.estimated_departure ? String(shipment.estimated_departure).substring(0, 16) : '',
        estimated_arrival: shipment?.estimated_arrival ? String(shipment.estimated_arrival).substring(0, 16) : '',
        status: shipment?.status ?? 'draft',
        remarks: shipment?.remarks ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('shipment.update', shipment.id) : route('shipment.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit & Update Shipment' : 'Create New Shipment'}>
            <Head title={isEdit ? 'Edit & Update Shipment' : 'Create New Shipment'} />
            <div className="space-y-3">
                
            
        
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Operations" subTitle={isEdit ? 'Edit & Update Shipment' : 'Create New Shipment'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Operations', href: route('shipment.index') },
                    ]} />
                    <Link href={route('shipment.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>




                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            {/* 1. Basic Info */}
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-blue-600">
                                    <Ship className="w-5 h-5" /> Shipment Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Shipment Number" name="shipment_number" value={data.shipment_number} onChange={v => setData('shipment_number', v.toUpperCase())} error={errors.shipment_number} placeholder="e.g., SHP-2026-001 (Auto if blank)" />
                                    <FormInput label="Linked Job" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={jobs} required placeholder="Select a job" />
                                    <FormInput label="Customer" name="customer_id" type="select" value={data.customer_id} onChange={v => setData('customer_id', v)} error={errors.customer_id} options={customers} required placeholder="Select customer" />
                                    <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required placeholder="Select branch" />
                                    <FormInput label="Shipment Mode" name="shipment_mode" type="select" value={data.shipment_mode} onChange={v => setData('shipment_mode', v)} error={errors.shipment_mode} options={SHIPMENT_MODES} required placeholder="Select mode" />
                                    <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={SHIPMENT_STATUS_OPTIONS} required placeholder="Select status" />
                                </div>
                            </div>

                            {/* 2. Parties */}
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Shipper & Consignee</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Shipper Name" name="shipper_name" value={data.shipper_name} onChange={v => setData('shipper_name', v)} error={errors.shipper_name} placeholder="e.g., ABC Exports" />
                                    <FormInput label="Shipper Contact" name="shipper_contact" value={data.shipper_contact} onChange={v => setData('shipper_contact', v)} error={errors.shipper_contact} placeholder="e.g., +977-98XXXXXXXX" />
                                    <FormInput label="Consignee Name" name="consignee_name" value={data.consignee_name} onChange={v => setData('consignee_name', v)} error={errors.consignee_name} placeholder="e.g., XYZ Imports" />
                                    <FormInput label="Consignee Contact" name="consignee_contact" value={data.consignee_contact} onChange={v => setData('consignee_contact', v)} error={errors.consignee_contact} placeholder="e.g., +1-234567890" />
                                </div>
                                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Shipper Address" name="shipper_address" type="textarea" rows={2} value={data.shipper_address} onChange={v => setData('shipper_address', v)} error={errors.shipper_address} placeholder="Full pickup address..." />
                                    <FormInput label="Consignee Address" name="consignee_address" type="textarea" rows={2} value={data.consignee_address} onChange={v => setData('consignee_address', v)} error={errors.consignee_address} placeholder="Full delivery address..." />
                                </div>
                            </div>

                            {/* 3. Route & Cargo */}
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Route & Cargo Details</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Origin Location" name="origin_location_id" type="select" value={data.origin_location_id} onChange={v => setData('origin_location_id', v)} error={errors.origin_location_id} options={locations} placeholder="Select origin port/city" />
                                    <FormInput label="Destination Location" name="destination_location_id" type="select" value={data.destination_location_id} onChange={v => setData('destination_location_id', v)} error={errors.destination_location_id} options={locations} placeholder="Select destination port/city" />
                                    <FormInput label="Origin Country" name="origin_country_id" type="select" value={data.origin_country_id} onChange={v => setData('origin_country_id', v)} error={errors.origin_country_id} options={countries} placeholder="Select country" />
                                    <FormInput label="Destination Country" name="destination_country_id" type="select" value={data.destination_country_id} onChange={v => setData('destination_country_id', v)} error={errors.destination_country_id} options={countries} placeholder="Select country" />
                                    
                                    <FormInput label="Total Packages" name="total_packages" type="number" value={data.total_packages} onChange={v => setData('total_packages', v)} error={errors.total_packages} placeholder="e.g., 50" />
                                    <FormInput label="Gross Weight (kg)" name="gross_weight" type="number" step="0.001" value={data.gross_weight} onChange={v => setData('gross_weight', v)} error={errors.gross_weight} placeholder="e.g., 1500.500" />
                                    <FormInput label="Net Weight (kg)" name="net_weight" type="number" step="0.001" value={data.net_weight} onChange={v => setData('net_weight', v)} error={errors.net_weight} placeholder="e.g., 1450.000" />
                                    <FormInput label="Chargeable Weight (kg)" name="chargeable_weight" type="number" step="0.001" value={data.chargeable_weight} onChange={v => setData('chargeable_weight', v)} error={errors.chargeable_weight} placeholder="e.g., 1500.500" />
                                    <FormInput label="Volume (CBM)" name="volume_cbm" type="number" step="0.001" value={data.volume_cbm} onChange={v => setData('volume_cbm', v)} error={errors.volume_cbm} placeholder="e.g., 12.500" />
                                    <FormInput label="Incoterm" name="incoterm" value={data.incoterm} onChange={v => setData('incoterm', v)} error={errors.incoterm} placeholder="e.g., FOB, CIF, EXW" />
                                </div>
                                <div className="mt-4">
                                    <FormInput label="Cargo Description" name="cargo_description" type="textarea" rows={3} value={data.cargo_description} onChange={v => setData('cargo_description', v)} error={errors.cargo_description} placeholder="Detailed description of goods, HS code, etc..." />
                                </div>
                            </div>
                        </div>

                       
                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4">Schedule & Financials</h2>
                                
                                <FormInput label="Estimated Departure" name="estimated_departure" type="datetime-local" value={data.estimated_departure} onChange={v => setData('estimated_departure', v)} error={errors.estimated_departure} />
                                <FormInput label="Estimated Arrival" name="estimated_arrival" type="datetime-local" value={data.estimated_arrival} onChange={v => setData('estimated_arrival', v)} error={errors.estimated_arrival} />
                                
                                <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required placeholder="Select currency" />
                                <FormInput label="Declared Value" name="declared_value" type="number" step="0.01" value={data.declared_value} onChange={v => setData('declared_value', v)} error={errors.declared_value} placeholder="e.g., 50000.00" />
                                
                                <FormInput label="Internal Remarks" name="remarks" type="textarea" rows={3} value={data.remarks} onChange={v => setData('remarks', v)} error={errors.remarks} placeholder="Any special instructions..." />

                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Shipment' : 'Create Shipment'}</>}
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