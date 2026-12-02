import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, PhoneCall } from 'lucide-react';
import { FOLLOW_UP_TYPES, FOLLOW_UP_STATUS_OPTIONS } from '@/constants/options';

export default function FollowUpFormModal({ isOpen, onClose, followUp, employees = [], leads = [], customers = [] }) {
    const isEdit = !!followUp;

    const [formData, setFormData] = useState({
        lead_id: '',
        customer_id: '',
        employee_id: '',
        follow_up_type: 'call',
        notes: '',
        outcome: '',
        scheduled_at: '',
        completed_at: '',
        next_follow_up: '',
        status: 'pending',
    });
    const [errors, setErrors] = useState({});
    const [targetType, setTargetType] = useState('lead'); // 'lead' or 'customer'

    useEffect(() => {
        if (followUp) {
            setFormData({
                lead_id: followUp.lead_id ?? '',
                customer_id: followUp.customer_id ?? '',
                employee_id: followUp.employee_id ?? '',
                follow_up_type: followUp.follow_up_type ?? 'call',
                notes: followUp.notes ?? '',
                outcome: followUp.outcome ?? '',
                scheduled_at: followUp.scheduled_at ? followUp.scheduled_at.slice(0, 16) : '',
                completed_at: followUp.completed_at ? followUp.completed_at.slice(0, 16) : '',
                next_follow_up: followUp.next_follow_up ? followUp.next_follow_up.slice(0, 16) : '',
                status: followUp.status ?? 'pending',
            });
            setTargetType(followUp.lead_id ? 'lead' : 'customer');
        } else {
            setFormData({
                lead_id: '',
                customer_id: '',
                employee_id: '',
                follow_up_type: 'call',
                notes: '',
                outcome: '',
                scheduled_at: '',
                completed_at: '',
                next_follow_up: '',
                status: 'pending',
            });
            setTargetType('lead');
        }
        setErrors({});
    }, [followUp, isOpen]);

    const handleTargetTypeChange = (type) => {
        setTargetType(type);
        // Reset the other one
        setFormData({
            ...formData,
            lead_id: type === 'lead' ? formData.lead_id : '',
            customer_id: type === 'customer' ? formData.customer_id : '',
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('crm.follow-ups.update', followUp.id)
            : route('crm.follow-ups.store');
        const method = isEdit ? 'put' : 'post';

        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    const handleClose = () => {
        setErrors({});
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title={isEdit ? 'Edit Follow-up' : 'Add Follow-up'} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
               
             
                <div>
                    <label className="form-label">Follow-up For <span className="text-red-500">*</span></label>
                    <div className="flex gap-4 mb-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="target_type"
                                value="lead"
                                checked={targetType === 'lead'}
                                onChange={() => handleTargetTypeChange('lead')}
                                className="w-4 h-4 text-purple-600"
                            />
                            <span className="text-sm">Lead</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="target_type"
                                value="customer"
                                checked={targetType === 'customer'}
                                onChange={() => handleTargetTypeChange('customer')}
                                className="w-4 h-4 text-purple-600"
                            />
                            <span className="text-sm">Customer</span>
                        </label>
                    </div>

                    {targetType === 'lead' ? (
                        <FormInput
                            label=""
                            name="lead_id"
                            type="select"
                            value={formData.lead_id}
                            onChange={(v) => setFormData({ ...formData, lead_id: v })}
                            error={errors.lead_id}
                            options={leads.map(l => ({
                                value: l.id,
                                label: l.company_name ? `${l.name} (${l.company_name})` : l.name
                            }))}
                            required
                        />
                    ) : (
                        <FormInput
                            label=""
                            name="customer_id"
                            type="select"
                            value={formData.customer_id}
                            onChange={(v) => setFormData({ ...formData, customer_id: v })}
                            error={errors.customer_id}
                            options={customers.map(c => ({
                                value: c.id,
                                label: c.company_name || c.contact_person || c.customer_code
                            }))}
                            required
                        />
                    )}
                </div>

            
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Follow-up Type"
                        name="follow_up_type"
                        type="select"
                        value={formData.follow_up_type}
                        onChange={(v) => setFormData({ ...formData, follow_up_type: v })}
                        error={errors.follow_up_type}
                        options={FOLLOW_UP_TYPES}
                        required
                    />
                    <FormInput
                        label="Assigned Employee"
                        name="employee_id"
                        type="select"
                        value={formData.employee_id}
                        onChange={(v) => setFormData({ ...formData, employee_id: v })}
                        error={errors.employee_id}
                        options={employees.map(e => ({ value: e.id, label: `${e.first_name} ${e.last_name}` }))}
                        required
                    />
                </div>

         
                <FormInput
                    label="Notes"
                    name="notes"
                    type="textarea"
                    rows={3}
                    value={formData.notes}
                    onChange={(v) => setFormData({ ...formData, notes: v })}
                    error={errors.notes}
                    required
                    placeholder="What was discussed?"
                />

    
               

         
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Scheduled At"
                        name="scheduled_at"
                        type="datetime-local"
                        value={formData.scheduled_at}
                        onChange={(v) => setFormData({ ...formData, scheduled_at: v })}
                        error={errors.scheduled_at}
                    />
                    <FormInput
                        label="Next Follow-up"
                        name="next_follow_up"
                        type="datetime-local"
                        value={formData.next_follow_up}
                        onChange={(v) => setFormData({ ...formData, next_follow_up: v })}
                        error={errors.next_follow_up}
                    />
                </div>

                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  <FormInput
                    label="Outcome"
                    name="outcome"
                    value={formData.outcome}
                    onChange={(v) => setFormData({ ...formData, outcome: v })}
                    error={errors.outcome}
                    placeholder="Result of the follow-up"
                />
                <FormInput
                    label="Status"
                    name="status"
                    type="select"
                    value={formData.status}
                    onChange={(v) => setFormData({ ...formData, status: v })}
                    error={errors.status}
                    options={FOLLOW_UP_STATUS_OPTIONS}
                    required
                />
            </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={handleClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Add Follow-up'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}