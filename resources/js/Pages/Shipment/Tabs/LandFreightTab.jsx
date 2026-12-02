import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Truck, Save, Info } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

export default function LandFreightTab({ shipment }) {
    const detail = shipment.land_freight_detail ?? shipment.landFreightDetail;
    
    const [formData, setFormData] = useState({
        carrier_name: detail?.carrier_name ?? '',
        vehicle_number: detail?.vehicle_number ?? '',
        driver_name: detail?.driver_name ?? '',
        driver_phone: detail?.driver_phone ?? '',
        driver_license: detail?.driver_license ?? '',
        consignment_number: detail?.consignment_number ?? '',
        lr_number: detail?.lr_number ?? '',
        border_point: detail?.border_point ?? '',
        route_details: detail?.route_details ?? '',
        departure_date: detail?.departure_date ? String(detail.departure_date).slice(0, 16) : '',
        arrival_date: detail?.arrival_date ? String(detail.arrival_date).slice(0, 16) : '',
    });
    
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (detail) {
            setFormData({
                carrier_name: detail.carrier_name ?? '',
                vehicle_number: detail.vehicle_number ?? '',
                driver_name: detail.driver_name ?? '',
                driver_phone: detail.driver_phone ?? '',
                driver_license: detail.driver_license ?? '',
                consignment_number: detail.consignment_number ?? '',
                lr_number: detail.lr_number ?? '',
                border_point: detail.border_point ?? '',
                route_details: detail.route_details ?? '',
                departure_date: detail.departure_date ? String(detail.departure_date).slice(0, 16) : '',
                arrival_date: detail.arrival_date ? String(detail.arrival_date).slice(0, 16) : '',
            });
        }
    }, [detail]);

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const method = detail ? 'put' : 'post';
        const url = detail 
            ? route('shipment.land-freight-details.update', [shipment.id, detail.id])
            : route('shipment.land-freight-details.store', shipment.id);

        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => setErrors({}),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" /> Land Freight Details
            </h3>

            <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-blue-700 dark:text-blue-300">
                    <p className="font-semibold">Land Transport Details:</p>
                    <p>Record vehicle, driver, and route information. <strong>Carrier Name</strong> is required.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <FormInput 
                        label="Carrier Name *" 
                        name="carrier_name" 
                        value={formData.carrier_name} 
                        onChange={(v) => setFormData({ ...formData, carrier_name: v })} 
                        error={errors.carrier_name} 
                        required 
                        placeholder="e.g., Nepal Transport Pvt Ltd"
                    />
                    <FormInput 
                        label="Vehicle Number" 
                        name="vehicle_number" 
                        value={formData.vehicle_number} 
                        onChange={(v) => setFormData({ ...formData, vehicle_number: v.toUpperCase() })} 
                        error={errors.vehicle_number} 
                        placeholder="e.g., BA 1 J 1234"
                    />
                    <FormInput 
                        label="Driver Name" 
                        name="driver_name" 
                        value={formData.driver_name} 
                        onChange={(v) => setFormData({ ...formData, driver_name: v })} 
                        error={errors.driver_name} 
                        placeholder="e.g., Ram Shrestha"
                    />
                    <FormInput 
                        label="Driver Phone" 
                        name="driver_phone" 
                        value={formData.driver_phone} 
                        onChange={(v) => setFormData({ ...formData, driver_phone: v })} 
                        error={errors.driver_phone} 
                        placeholder="e.g., +977-98XXXXXXXX"
                    />
                    <FormInput 
                        label="Driver License" 
                        name="driver_license" 
                        value={formData.driver_license} 
                        onChange={(v) => setFormData({ ...formData, driver_license: v.toUpperCase() })} 
                        error={errors.driver_license} 
                        placeholder="e.g., 01-02-1234567"
                    />
                    <FormInput 
                        label="Consignment Number" 
                        name="consignment_number" 
                        value={formData.consignment_number} 
                        onChange={(v) => setFormData({ ...formData, consignment_number: v })} 
                        error={errors.consignment_number} 
                        placeholder="e.g., CON-2026-001"
                    />
                    <FormInput 
                        label="LR Number" 
                        name="lr_number" 
                        value={formData.lr_number} 
                        onChange={(v) => setFormData({ ...formData, lr_number: v })} 
                        error={errors.lr_number} 
                        placeholder="Lorry Receipt Number"
                    />
                    <FormInput 
                        label="Border Point" 
                        name="border_point" 
                        value={formData.border_point} 
                        onChange={(v) => setFormData({ ...formData, border_point: v })} 
                        error={errors.border_point} 
                        placeholder="e.g., Birgunj, Kakarbhitta"
                    />
                    <FormInput 
                        label="Departure Date" 
                        name="departure_date" 
                        type="datetime-local"
                        value={formData.departure_date} 
                        onChange={(v) => setFormData({ ...formData, departure_date: v })} 
                        error={errors.departure_date} 
                    />
                   
                </div>


                 <FormInput 
                        label="Arrival Date" 
                        name="arrival_date" 
                        type="datetime-local"
                        value={formData.arrival_date} 
                        onChange={(v) => setFormData({ ...formData, arrival_date: v })} 
                        error={errors.arrival_date} 
                    />
                
                <FormInput 
                    label="Route Details" 
                    name="route_details" 
                    type="textarea"
                    rows={3}
                    value={formData.route_details} 
                    onChange={(v) => setFormData({ ...formData, route_details: v })} 
                    error={errors.route_details} 
                    placeholder="e.g., Kathmandu → Narayanghat → Birgunj → Raxaul (India)"
                />

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> 
                        {detail ? 'Update Land Details' : 'Save Land Details'}
                    </Button>
                </div>
            </form>
        </div>
    );
}