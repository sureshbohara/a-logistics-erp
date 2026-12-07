import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

const BOOKING_STATUS = [
    { value: 'pending',   label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'completed', label: 'Completed' },
];

export default function BookingModal({ isOpen, onClose, shipment, suppliers = [], locations = [] }) {
    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        booking_number: '',
        carrier_id: '',
        carrier_reference: '',
        booking_date: today,
        departure_date: '',
        arrival_date: '',
        origin_port: '',
        destination_port: '',
        origin_airport: '',
        destination_airport: '',
        booking_status: 'pending',
        remarks: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({
                booking_number: '',
                carrier_id: '',
                carrier_reference: '',
                booking_date: today,
                departure_date: '',
                arrival_date: '',
                origin_port: '',
                destination_port: '',
                origin_airport: '',
                destination_airport: '',
                booking_status: 'pending',
                remarks: '',
            });
            setErrors({});
        }
    }, [isOpen, today]);

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('shipment.bookings.store', shipment.id), formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    const supplierOptions = suppliers.map(s => ({
        value: String(s.value ?? s.id ?? ''),
        label: s.label ?? s.company_name ?? '',
    }));

    const portOptions = locations.map(l => ({
        value: l.location_name ?? l.value ?? '',
        label: l.label ?? `${l.location_code} - ${l.location_name}`,
    }));

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Booking" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Booking Number"
                        name="booking_number"
                        value={formData.booking_number}
                        onChange={(v) => setFormData({ ...formData, booking_number: v })}
                        error={errors.booking_number}
                        placeholder="Leave blank to auto-generate"
                    />
                    <FormInput
                        label="Carrier"
                        name="carrier_id"
                        type="select"
                        value={formData.carrier_id}
                        onChange={(v) => setFormData({ ...formData, carrier_id: v })}
                        error={errors.carrier_id}
                        options={supplierOptions}
                        required
                        placeholder="Select carrier"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Carrier Reference"
                        name="carrier_reference"
                        value={formData.carrier_reference}
                        onChange={(v) => setFormData({ ...formData, carrier_reference: v })}
                        error={errors.carrier_reference}
                        placeholder="e.g., MAEU1234567"
                    />
                    <FormInput
                        label="Booking Date"
                        name="booking_date"
                        type="date"
                        value={formData.booking_date}
                        onChange={(v) => setFormData({ ...formData, booking_date: v })}
                        error={errors.booking_date}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Origin Port / Airport"
                        name="origin_port"
                        type="select"
                        value={formData.origin_port}
                        onChange={(v) => setFormData({ ...formData, origin_port: v })}
                        error={errors.origin_port}
                        options={portOptions}
                        placeholder="Select origin port"
                    />
                    <FormInput
                        label="Destination Port / Airport"
                        name="destination_port"
                        type="select"
                        value={formData.destination_port}
                        onChange={(v) => setFormData({ ...formData, destination_port: v })}
                        error={errors.destination_port}
                        options={portOptions}
                        placeholder="Select destination port"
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
                        label="Booking Status"
                        name="booking_status"
                        type="select"
                        value={formData.booking_status}
                        onChange={(v) => setFormData({ ...formData, booking_status: v })}
                        error={errors.booking_status}
                        options={BOOKING_STATUS}
                        required
                    />
                    <FormInput
                        label="Remarks"
                        name="remarks"
                        type="text"
                        value={formData.remarks}
                        onChange={(v) => setFormData({ ...formData, remarks: v })}
                        error={errors.remarks}
                        placeholder="Any special instructions..."
                    />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> Add Booking
                    </Button>
                </div>
            </form>
        </Modal>
    );
}