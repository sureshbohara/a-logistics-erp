import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, UserPlus } from 'lucide-react';

export default function ContactModal({ isOpen, onClose, supplier, contact }) {
    const isEdit = !!contact;
    const [formData, setFormData] = useState({
        contact_name: '', designation: '', email: '', phone: '', is_primary: false,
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
            });
        } else {
            setFormData({ contact_name: '', designation: '', email: '', phone: '', is_primary: false });
        }
        setErrors({});
    }, [contact, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('crm.suppliers.contacts.update', [supplier.id, contact.id])
            : route('crm.suppliers.contacts.store', supplier.id);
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
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <UserPlus className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                        {isEdit ? 'Update contact details.' : 'Add a new contact person for this supplier.'}
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Contact Name" name="contact_name" value={formData.contact_name} onChange={(v) => setFormData({ ...formData, contact_name: v })} error={errors.contact_name} required placeholder="e.g., Sita Sharma" />
                    <FormInput label="Designation" name="designation" value={formData.designation} onChange={(v) => setFormData({ ...formData, designation: v })} error={errors.designation} placeholder="e.g., Manager" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Email" name="email" type="email" value={formData.email} onChange={(v) => setFormData({ ...formData, email: v })} error={errors.email} />
                    <FormInput label="Phone" name="phone" value={formData.phone} onChange={(v) => setFormData({ ...formData, phone: v })} error={errors.phone} required />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={formData.is_primary} onChange={(e) => setFormData({ ...formData, is_primary: e.target.checked })} className="w-4 h-4 rounded text-blue-600" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Primary Contact</span>
                </label>
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Add'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}