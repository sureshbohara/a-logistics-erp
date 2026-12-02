import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Truck, Save, ArrowLeft, Loader2, MapPin, Calendar } from 'lucide-react';
import { TRIP_TYPES, TRIP_STATUS_OPTIONS } from '@/constants/options';

const formatDateTimeLocal = (date) => {
    if (!date) return '';
    return String(date).replace(' ', 'T').slice(0, 16);
};

export default function TripForm({
    trip,
    branches = [],
    vehicles = [],
    drivers = [],
    helpers = [],
    jobs = [],
    shipments = [],
    locations = [], 
}) {
    const isEdit = !!trip;

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: trip?.branch_id ?? '',
        trip_number: trip?.trip_number ?? '',
        job_id: trip?.job_id ?? '',
        shipment_id: trip?.shipment_id ?? '',
        vehicle_id: trip?.vehicle_id ?? '',
        driver_id: trip?.driver_id ?? '',
        helper_id: trip?.helper_id ?? '',
        trip_type: trip?.trip_type ?? 'single',

        origin: trip?.origin ?? '',
        destination: trip?.destination ?? '',
        route_details: trip?.route_details ?? '',
        cargo_weight: trip?.cargo_weight ?? '',
        cargo_packages: trip?.cargo_packages ?? '',

        start_date: formatDateTimeLocal(trip?.start_date),
        expected_end_date: formatDateTimeLocal(trip?.expected_end_date),
        actual_end_date: formatDateTimeLocal(trip?.actual_end_date),
        starting_odometer: trip?.starting_odometer ?? '',
        ending_odometer: trip?.ending_odometer ?? '',
        distance_km: trip?.distance_km ?? '',

        status: trip?.status ?? 'scheduled',
        remarks: trip?.remarks ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('transport.trips.update', trip.id) : route('transport.trips.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit & Update Trip' : 'Create New Trip'}>
            <Head title={isEdit ? 'Edit & Update Trip' : 'Create New Trip'} />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Transport" subTitle={isEdit ? 'Edit & Update Trip' : 'Create New Trip'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Trips', href: route('transport.trips.index') },
                    ]} />
                    <Link href={route('transport.trips.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* LEFT SIDE */}
                        <div className="lg:col-span-2">
                            <div className="card p-6 space-y-8">
                                
                             
                                <div>
                                    <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-gray-900 dark:text-white">
                                        <Truck className="w-5 h-5 text-blue-600" /> Trip Information
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput label="Trip Number" name="trip_number" value={data.trip_number} onChange={v => setData('trip_number', v.toUpperCase())} error={errors.trip_number} placeholder="Auto-generated if blank" />
                                        <FormInput label="Branch *" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required placeholder="Select branch" />
                                        <FormInput label="Job (Optional)" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={[{ value: '', label: '— None —' }, ...jobs]} placeholder="Select job" />
                                        <FormInput label="Shipment (Optional)" name="shipment_id" type="select" value={data.shipment_id} onChange={v => setData('shipment_id', v)} error={errors.shipment_id} options={[{ value: '', label: '— None —' }, ...shipments]} placeholder="Select shipment" />
                                        <FormInput label="Vehicle *" name="vehicle_id" type="select" value={data.vehicle_id} onChange={v => setData('vehicle_id', v)} error={errors.vehicle_id} options={vehicles} required placeholder="Select vehicle" />
                                        <FormInput label="Driver *" name="driver_id" type="select" value={data.driver_id} onChange={v => setData('driver_id', v)} error={errors.driver_id} options={drivers} required placeholder="Select driver" />
                                        <FormInput label="Helper (Optional)" name="helper_id" type="select" value={data.helper_id} onChange={v => setData('helper_id', v)} error={errors.helper_id} options={[{ value: '', label: '— None —' }, ...helpers]} placeholder="Select helper" />
                                        <FormInput label="Trip Type *" name="trip_type" type="select" value={data.trip_type} onChange={v => setData('trip_type', v)} error={errors.trip_type} options={TRIP_TYPES} required placeholder="Select trip type" />
                                    </div>
                                </div>

                        
                                <div>
                                    <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-gray-900 dark:text-white">
                                        <MapPin className="w-5 h-5 text-blue-600" /> Route & Cargo
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput
                                            label="Origin *"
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
                                            label="Destination *"
                                            name="destination"
                                            type="select"
                                            value={data.destination}
                                            onChange={v => setData('destination', v)}
                                            error={errors.destination}
                                            options={locations}
                                            required
                                            placeholder="Select destination location"
                                        />
                                        <FormInput label="Cargo Weight (kg)" name="cargo_weight" type="number" step="0.01" value={data.cargo_weight} onChange={v => setData('cargo_weight', v)} error={errors.cargo_weight} placeholder="Enter cargo weight" />
                                        <FormInput label="Cargo Packages" name="cargo_packages" type="number" value={data.cargo_packages} onChange={v => setData('cargo_packages', v)} error={errors.cargo_packages} placeholder="Enter number of packages" />
                                    </div>
                                    <div className="mt-4">
                                        <FormInput label="Route Details" name="route_details" type="text" value={data.route_details} onChange={v => setData('route_details', v)} error={errors.route_details} placeholder="Enter detailed route information (e.g., via Narayanghat)..." />
                                    </div>
                                </div>

                                
                                <div>
                                    <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-gray-900 dark:text-white">
                                        <Calendar className="w-5 h-5 text-blue-600" /> Timeline & Odometer
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput label="Start Date" name="start_date" type="datetime-local" value={data.start_date} onChange={v => setData('start_date', v)} error={errors.start_date} />
                                        <FormInput label="Expected End Date" name="expected_end_date" type="datetime-local" value={data.expected_end_date} onChange={v => setData('expected_end_date', v)} error={errors.expected_end_date} />
                                        <FormInput label="Actual End Date" name="actual_end_date" type="datetime-local" value={data.actual_end_date} onChange={v => setData('actual_end_date', v)} error={errors.actual_end_date} />
                                        <FormInput label="Starting Odometer (km)" name="starting_odometer" type="number" step="0.1" value={data.starting_odometer} onChange={v => setData('starting_odometer', v)} error={errors.starting_odometer} placeholder="Enter starting odometer" />
                                        <FormInput label="Ending Odometer (km)" name="ending_odometer" type="number" step="0.1" value={data.ending_odometer} onChange={v => setData('ending_odometer', v)} error={errors.ending_odometer} placeholder="Enter ending odometer" />
                                        <FormInput label="Distance (km)" name="distance_km" type="number" step="0.1" value={data.distance_km} onChange={v => setData('distance_km', v)} error={errors.distance_km} placeholder="Enter total distance" />
                                    </div>
                                </div>

                            </div>
                        </div>

                    
                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Status & Remarks</h2>
                                <FormInput label="Status *" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={TRIP_STATUS_OPTIONS} required placeholder="Select trip status" />
                                <FormInput label="Remarks" name="remarks" type="textarea" rows={5} value={data.remarks} onChange={v => setData('remarks', v)} error={errors.remarks} placeholder="Enter additional remarks or notes..." />
                                
                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</>
                                        ) : (
                                            <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Trip' : 'Create Trip'}</>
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