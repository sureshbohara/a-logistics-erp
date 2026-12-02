import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Ship, Save, Info } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

export default function SeaFreightTab({ shipment }) {
    const detail = shipment.sea_freight_detail ?? shipment.seaFreightDetail;
    
    const [formData, setFormData] = useState({
        shipping_line: detail?.shipping_line ?? '',
        vessel_name: detail?.vessel_name ?? '',
        voyage_number: detail?.voyage_number ?? '',
        bill_of_lading_number: detail?.bill_of_lading_number ?? '',
        master_bl_number: detail?.master_bl_number ?? '',
        house_bl_number: detail?.house_bl_number ?? '',
        container_count: detail?.container_count ?? '',
        container_type: detail?.container_type ?? '',
        loading_port: detail?.loading_port ?? '',
        discharge_port: detail?.discharge_port ?? '',
        transit_port: detail?.transit_port ?? '',
        etd: detail?.etd ? String(detail.etd).slice(0, 16) : '',
        eta: detail?.eta ? String(detail.eta).slice(0, 16) : '',
        atd: detail?.atd ? String(detail.atd).slice(0, 16) : '',
        ata: detail?.ata ? String(detail.ata).slice(0, 16) : '',
    });
    
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (detail) {
            setFormData({
                shipping_line: detail.shipping_line ?? '',
                vessel_name: detail.vessel_name ?? '',
                voyage_number: detail.voyage_number ?? '',
                bill_of_lading_number: detail.bill_of_lading_number ?? '',
                master_bl_number: detail.master_bl_number ?? '',
                house_bl_number: detail.house_bl_number ?? '',
                container_count: detail.container_count ?? '',
                container_type: detail.container_type ?? '',
                loading_port: detail.loading_port ?? '',
                discharge_port: detail.discharge_port ?? '',
                transit_port: detail.transit_port ?? '',
                etd: detail.etd ? String(detail.etd).slice(0, 16) : '',
                eta: detail.eta ? String(detail.eta).slice(0, 16) : '',
                atd: detail.atd ? String(detail.atd).slice(0, 16) : '',
                ata: detail.ata ? String(detail.ata).slice(0, 16) : '',
            });
        }
    }, [detail]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const method = detail ? 'put' : 'post';
        const url = detail 
            ? route('shipment.sea-freight-details.update', [shipment.id, detail.id])
            : route('shipment.sea-freight-details.store', shipment.id);

        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => setErrors({}),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <Ship className="w-5 h-5 text-blue-600" /> Sea Freight Details
            </h3>

            <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-blue-700 dark:text-blue-300">
                    <p className="font-semibold">Sea Transport Details:</p>
                    <p>Record vessel, voyage, and BL information. <strong>Shipping Line</strong> and <strong>Bill of Lading</strong> are critical for ocean freight tracking.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <FormInput 
                        label="Shipping Line *" 
                        name="shipping_line" 
                        value={formData.shipping_line} 
                        onChange={(v) => setFormData({ ...formData, shipping_line: v })} 
                        error={errors.shipping_line} 
                        required 
                        placeholder="e.g., Maersk, MSC, Hapag-Lloyd"
                    />
                    <FormInput 
                        label="Vessel Name" 
                        name="vessel_name" 
                        value={formData.vessel_name} 
                        onChange={(v) => setFormData({ ...formData, vessel_name: v })} 
                        error={errors.vessel_name} 
                        placeholder="e.g., MSC GULSUN"
                    />
                    <FormInput 
                        label="Voyage Number" 
                        name="voyage_number" 
                        value={formData.voyage_number} 
                        onChange={(v) => setFormData({ ...formData, voyage_number: v.toUpperCase() })} 
                        error={errors.voyage_number} 
                        placeholder="e.g., 024E"
                    />
                    <FormInput 
                        label="Container Type" 
                        name="container_type" 
                        value={formData.container_type} 
                        onChange={(v) => setFormData({ ...formData, container_type: v.toUpperCase() })} 
                        error={errors.container_type} 
                        placeholder="e.g., 20GP, 40HC"
                    />
                    <FormInput 
                        label="Bill of Lading (BL)" 
                        name="bill_of_lading_number" 
                        value={formData.bill_of_lading_number} 
                        onChange={(v) => setFormData({ ...formData, bill_of_lading_number: v.toUpperCase() })} 
                        error={errors.bill_of_lading_number} 
                        placeholder="e.g., MEDU1234567"
                    />
                    <FormInput 
                        label="Master BL" 
                        name="master_bl_number" 
                        value={formData.master_bl_number} 
                        onChange={(v) => setFormData({ ...formData, master_bl_number: v.toUpperCase() })} 
                        error={errors.master_bl_number} 
                        placeholder="e.g., MEDU1234567"
                    />
                    <FormInput 
                        label="House BL" 
                        name="house_bl_number" 
                        value={formData.house_bl_number} 
                        onChange={(v) => setFormData({ ...formData, house_bl_number: v.toUpperCase() })} 
                        error={errors.house_bl_number} 
                        placeholder="e.g., HBL-001"
                    />
                    <FormInput 
                        label="Container Count" 
                        name="container_count" 
                        type="number"
                        value={formData.container_count} 
                        onChange={(v) => setFormData({ ...formData, container_count: v })} 
                        error={errors.container_count} 
                        placeholder="e.g., 2"
                    />
                    <FormInput 
                        label="Loading Port" 
                        name="loading_port" 
                        value={formData.loading_port} 
                        onChange={(v) => setFormData({ ...formData, loading_port: v.toUpperCase() })} 
                        error={errors.loading_port} 
                        placeholder="e.g., NSRSA (Nhava Sheva)"
                    />
                    <FormInput 
                        label="Discharge Port" 
                        name="discharge_port" 
                        value={formData.discharge_port} 
                        onChange={(v) => setFormData({ ...formData, discharge_port: v.toUpperCase() })} 
                        error={errors.discharge_port} 
                        placeholder="e.g., BIRGUNJ"
                    />
                    <FormInput 
                        label="Transit Port" 
                        name="transit_port" 
                        value={formData.transit_port} 
                        onChange={(v) => setFormData({ ...formData, transit_port: v.toUpperCase() })} 
                        error={errors.transit_port} 
                        placeholder="e.g., KOLKATA"
                    />
                    <FormInput 
                        label="ETD (Est. Departure)" 
                        name="etd" 
                        type="datetime-local"
                        value={formData.etd} 
                        onChange={(v) => setFormData({ ...formData, etd: v })} 
                        error={errors.etd} 
                    />
                    <FormInput 
                        label="ETA (Est. Arrival)" 
                        name="eta" 
                        type="datetime-local"
                        value={formData.eta} 
                        onChange={(v) => setFormData({ ...formData, eta: v })} 
                        error={errors.eta} 
                    />
                    <FormInput 
                        label="ATD (Actual Departure)" 
                        name="atd" 
                        type="datetime-local"
                        value={formData.atd} 
                        onChange={(v) => setFormData({ ...formData, atd: v })} 
                        error={errors.atd} 
                    />
                    <FormInput 
                        label="ATA (Actual Arrival)" 
                        name="ata" 
                        type="datetime-local"
                        value={formData.ata} 
                        onChange={(v) => setFormData({ ...formData, ata: v })} 
                        error={errors.ata} 
                    />
                </div>
                
                <div className="flex justify-end gap-2">
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> 
                        {detail ? 'Update Sea Details' : 'Save Sea Details'}
                    </Button>
                </div>
            </form>
        </div>
    );
}