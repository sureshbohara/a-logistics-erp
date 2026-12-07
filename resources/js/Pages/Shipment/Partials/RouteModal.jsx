import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

const getNextSequence = (routes = []) => {
    if (!routes.length) return 1;
    const max = Math.max(...routes.map(r => Number(r.sequence) || 0));
    return max + 1;
};

export default function RouteModal({ isOpen, onClose, shipment, suppliers = [], locations = [] }) {
    const [formData, setFormData] = useState({
        sequence: 1,
        transport_mode: 'air',
        origin_location_id: '',
        destination_location_id: '',
        origin: '',
        destination: '',
        departure_date: '',
        arrival_date: '',
        carrier_id: '',
        carrier_reference: '',
        remarks: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({
                sequence: getNextSequence(shipment.routes ?? []),
                transport_mode: 'air',
                origin_location_id: '',
                destination_location_id: '',
                origin: '',
                destination: '',
                departure_date: '',
                arrival_date: '',
                carrier_id: '',
                carrier_reference: '',
                remarks: '',
            });
            setErrors({});
        }
    }, [isOpen, shipment]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = { ...formData };

        if (payload.origin_location_id && !payload.origin) {
            const loc = locations.find(l => String(l.value) === String(payload.origin_location_id));
            if (loc) payload.origin = loc.location_name ?? loc.label;
        }
        if (payload.destination_location_id && !payload.destination) {
            const loc = locations.find(l => String(l.value) === String(payload.destination_location_id));
            if (loc) payload.destination = loc.location_name ?? loc.label;
        }

        router.post(route('shipment.routes.store', shipment.id), payload, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    const locationOptions = locations.map(l => ({
        value: l.value ?? l.id ?? '',
        label: l.label ?? l.location_name ?? '',
    }));

    const supplierOptions = suppliers.map(s => ({
        value: s.value ?? s.id ?? '',
        label: s.label ?? s.company_name ?? '',
    }));

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Route" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Sequence"
                        name="sequence"
                        type="number"
                        value={formData.sequence}
                        onChange={(v) => setFormData({ ...formData, sequence: v })}
                        error={errors.sequence}
                        required
                    />
                    <FormInput
                        label="Transport Mode"
                        name="transport_mode"
                        type="select"
                        value={formData.transport_mode}
                        onChange={(v) => setFormData({ ...formData, transport_mode: v })}
                        error={errors.transport_mode}
                        options={[
                            { value: 'air', label: 'Air' },
                            { value: 'sea', label: 'Sea' },
                            { value: 'land', label: 'Land' },
                            { value: 'rail', label: 'Rail' },
                        ]}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Origin Location"
                        name="origin_location_id"
                        type="select"
                        value={formData.origin_location_id}
                        onChange={(v) => setFormData({ ...formData, origin_location_id: v })}
                        error={errors.origin_location_id}
                        options={locationOptions}
                        placeholder="Select origin location"
                    />
                    <FormInput
                        label="Destination Location"
                        name="destination_location_id"
                        type="select"
                        value={formData.destination_location_id}
                        onChange={(v) => setFormData({ ...formData, destination_location_id: v })}
                        error={errors.destination_location_id}
                        options={locationOptions}
                        placeholder="Select destination location"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Departure Date"
                        name="departure_date"
                        type="datetime-local"
                        value={formData.departure_date}
                        onChange={(v) => setFormData({ ...formData, departure_date: v })}
                        error={errors.departure_date}
                    />
                    <FormInput
                        label="Arrival Date"
                        name="arrival_date"
                        type="datetime-local"
                        value={formData.arrival_date}
                        onChange={(v) => setFormData({ ...formData, arrival_date: v })}
                        error={errors.arrival_date}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Carrier"
                        name="carrier_id"
                        type="select"
                        value={formData.carrier_id}
                        onChange={(v) => setFormData({ ...formData, carrier_id: v })}
                        error={errors.carrier_id}
                        options={supplierOptions}
                        placeholder="Select carrier"
                    />
                    <FormInput
                        label="Carrier Reference"
                        name="carrier_reference"
                        value={formData.carrier_reference}
                        onChange={(v) => setFormData({ ...formData, carrier_reference: v })}
                        error={errors.carrier_reference}
                        placeholder="e.g., MAEU1234567"
                    />
                </div>

                <FormInput
                    label="Remarks"
                    name="remarks"
                    type="text"
                    value={formData.remarks}
                    onChange={(v) => setFormData({ ...formData, remarks: v })}
                    error={errors.remarks}
                />

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> Add
                    </Button>
                </div>
            </form>
        </Modal>
    );
}