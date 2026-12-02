import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Landmark } from 'lucide-react';

export default function BankFormModal({ isOpen, onClose, editing, countries = [] }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({
        country_id: '', bank_name: '', bank_code: '', swift_code: '',
        branch_name: '', address: '', phone: '', email: '', website: '', is_active: true,
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                country_id: editing.country_id ?? '',
                bank_name: editing.bank_name ?? '',
                bank_code: editing.bank_code ?? '',
                swift_code: editing.swift_code ?? '',
                branch_name: editing.branch_name ?? '',
                address: editing.address ?? '',
                phone: editing.phone ?? '',
                email: editing.email ?? '',
                website: editing.website ?? '',
                is_active: editing.is_active ?? true,
            });
        } else {
            setFormData({
                country_id: '', bank_name: '', bank_code: '', swift_code: '',
                branch_name: '', address: '', phone: '', email: '', website: '', is_active: true,
            });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('finance.banks.update', editing.id) : route('finance.banks.store');
        const method = isEdit ? 'put' : 'post';
        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Bank' : 'Add Bank'} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 rounded-lg">
                    <Landmark className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700">Bank master data (used by bank accounts, payments).</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Bank Name" name="bank_name" value={formData.bank_name} onChange={(v) => setFormData({ ...formData, bank_name: v })} error={errors.bank_name} required placeholder="e.g., Nepal Investment Bank" />
                    <FormInput label="Bank Code" name="bank_code" value={formData.bank_code} onChange={(v) => setFormData({ ...formData, bank_code: v.toUpperCase() })} error={errors.bank_code} placeholder="e.g., NIBL" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="SWIFT Code" name="swift_code" value={formData.swift_code} onChange={(v) => setFormData({ ...formData, swift_code: v.toUpperCase() })} error={errors.swift_code} placeholder="e.g., NIBLNPKT" />
                    <FormInput label="Branch Name" name="branch_name" value={formData.branch_name} onChange={(v) => setFormData({ ...formData, branch_name: v })} error={errors.branch_name} />
                </div>

                <FormInput label="Address" name="address" value={formData.address} onChange={(v) => setFormData({ ...formData, address: v })} error={errors.address} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Country" name="country_id" type="select" value={formData.country_id} onChange={(v) => setFormData({ ...formData, country_id: v })} error={errors.country_id} options={countries.map(c => ({ value: c.id, label: c.country_name }))} />
                    <FormInput label="Phone" name="phone" value={formData.phone} onChange={(v) => setFormData({ ...formData, phone: v })} error={errors.phone} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Email" name="email" type="email" value={formData.email} onChange={(v) => setFormData({ ...formData, email: v })} error={errors.email} />
                    <FormInput label="Website" name="website" value={formData.website} onChange={(v) => setFormData({ ...formData, website: v })} error={errors.website} />
                </div>

             

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}</Button>
                </div>
            </form>
        </Modal>
    );
}