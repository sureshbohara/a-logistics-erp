import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

const STOP_TYPES = [
    { value: 'pickup', label: 'Pickup' },
    { value: 'delivery', label: 'Delivery' },
    { value: 'fuel', label: 'Fuel Stop' },
    { value: 'rest', label: 'Rest Break' },
    { value: 'checkpoint', label: 'Checkpoint' },
    { value: 'other', label: 'Other' },
];

const STOP_STATUSES = [
    { value: 'pending', label: 'Pending' },
    { value: 'arrived', label: 'Arrived' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'skipped', label: 'Skipped' },
];

export default function StopModal({ isOpen, onClose, trip, locations = [] }) {
    const [formData, setFormData] = useState({
        sequence: (trip.stops?.length ?? 0) + 1,
        stop_type: 'pickup',
        location_name: '',
        address: '',
        planned_arrival: '',
        actual_arrival: '',
        status: 'pending',
        remarks: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({
                sequence: (trip.stops?.length ?? 0) + 1,
                stop_type: 'pickup',
                location_name: '',
                address: '',
                planned_arrival: '',
                actual_arrival: '',
                status: 'pending',
                remarks: '',
            });
            setErrors({});
        }
    }, [isOpen, trip]);

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('transport.trips.stops.store', trip.id), formData, {
            preserveScroll: true,
            only: ['trip'],
            preserveState: false,
            
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Trip Stop" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Sequence" name="sequence" type="number" value={formData.sequence} onChange={(v) => setFormData({ ...formData, sequence: v })} error={errors.sequence} required />
                    <FormInput label="Stop Type" name="stop_type" type="select" value={formData.stop_type} onChange={(v) => setFormData({ ...formData, stop_type: v })} error={errors.stop_type} options={STOP_TYPES} required />
                </div>
              

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Location Name" name="location_name" value={formData.location_name} onChange={(v) => setFormData({ ...formData, location_name: v })} error={errors.location_name} required placeholder="e.g., Kathmandu Warehouse" />
                <FormInput label="Address" name="address" value={formData.address} onChange={(v) => setFormData({ ...formData, address: v })} error={errors.address} placeholder="Detailed address" />
               </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Planned Arrival" name="planned_arrival" type="datetime-local" value={formData.planned_arrival} onChange={(v) => setFormData({ ...formData, planned_arrival: v })} error={errors.planned_arrival} />
                    <FormInput label="Actual Arrival" name="actual_arrival" type="datetime-local" value={formData.actual_arrival} onChange={(v) => setFormData({ ...formData, actual_arrival: v })} error={errors.actual_arrival} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Status" name="status" type="select" value={formData.status} onChange={(v) => setFormData({ ...formData, status: v })} error={errors.status} options={STOP_STATUSES} required />
                    <FormInput label="Remarks" name="remarks" type="text" value={formData.remarks} onChange={(v) => setFormData({ ...formData, remarks: v })} error={errors.remarks} />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> Add Stop</Button>
                </div>
            </form>
        </Modal>
    );
}