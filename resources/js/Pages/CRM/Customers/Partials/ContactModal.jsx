import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

export default function ContactModal({ isOpen, onClose, customer, contact }) {
    const isEdit = !!contact;
    const [formData, setFormData] = useState({
        contact_name: '', designation: '', email: '', phone: '',
        is_primary: false, is_active: true,
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (contact) {
            setFormData({
                contact_name: contact.contact_name ?? '',
                designation: contact.designation ?? '',
                email: contact.email ?? '',
                phone: contact.phone ?? '',
                is_primary: contact.is_primary ?? false,
                is_active: contact.is_active ?? true,
            });
        } else {
            setFormData({ contact_name: '', designation: '', email: '', phone: '', is_primary: false, is_active: true });
        }
        setErrors({});
    }, [contact, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('crm.customers.contacts.update', [customer.id, contact.id])
            : route('crm.customers.contacts.store', customer.id);
        const method = isEdit ? 'put' : 'post';

        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Contact' : 'Add Contact'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Contact Name" name="contact_name" value={formData.contact_name} onChange={(v) => setFormData({ ...formData, contact_name: v })} error={errors.contact_name} required placeholder="e.g., Ram Sharma" />
                    <FormInput label="Designation" name="designation" value={formData.designation} onChange={(v) => setFormData({ ...formData, designation: v })} error={errors.designation} placeholder="e.g., Manager" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Email" name="email" type="email" value={formData.email} onChange={(v) => setFormData({ ...formData, email: v })} error={errors.email} placeholder="e.g., ram@abc.com" />
                    <FormInput label="Phone" name="phone" value={formData.phone} onChange={(v) => setFormData({ ...formData, phone: v })} error={errors.phone} required placeholder="e.g., 98XXXXXXXX" />
                </div>

                <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={formData.is_primary} onChange={(e) => setFormData({ ...formData, is_primary: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                        <span className="text-sm">Primary Contact</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                        <span className="text-sm">Active</span>
                    </label>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}