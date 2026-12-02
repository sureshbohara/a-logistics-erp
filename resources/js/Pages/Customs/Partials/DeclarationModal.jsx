import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';
import { DECLARATION_STATUS } from '@/constants/options';

export default function DeclarationModal({ isOpen, onClose, customsCase, currencies = [] }) {
    const [formData, setFormData] = useState({
        declaration_number: '',
        declaration_date: new Date().toISOString().split('T')[0],
        customs_reference: '',
        declared_value: 0,
        currency_id: currencies[0]?.id ?? '',
        exchange_rate: 1,
        declaration_status: 'draft',
        remarks: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({
                declaration_number: '',
                declaration_date: new Date().toISOString().split('T')[0],
                customs_reference: '',
                declared_value: 0,
                currency_id: currencies[0]?.id ?? '',
                exchange_rate: 1,
                declaration_status: 'draft',
                remarks: '',
            });
            setErrors({});
        }
    }, [isOpen, currencies]);

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('customs.cases.declarations.store', customsCase.id), formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Declaration" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Declaration Number" name="declaration_number" value={formData.declaration_number} onChange={(v) => setFormData({ ...formData, declaration_number: v })} error={errors.declaration_number} required placeholder="e.g., DEC-2026-001" />
                    <FormInput label="Declaration Date" name="declaration_date" type="date" value={formData.declaration_date} onChange={(v) => setFormData({ ...formData, declaration_date: v })} error={errors.declaration_date} required />
                </div>

                <FormInput label="Customs Reference" name="customs_reference" value={formData.customs_reference} onChange={(v) => setFormData({ ...formData, customs_reference: v })} error={errors.customs_reference} placeholder="Customs office reference" />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Declared Value" name="declared_value" type="number" step="0.01" value={formData.declared_value} onChange={(v) => setFormData({ ...formData, declared_value: v })} error={errors.declared_value} required />
                    <FormInput label="Currency" name="currency_id" type="select" value={formData.currency_id} onChange={(v) => setFormData({ ...formData, currency_id: v })} error={errors.currency_id} options={currencies.map(c => ({ value: c.id, label: c.code }))} required />
                    <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.000001" value={formData.exchange_rate} onChange={(v) => setFormData({ ...formData, exchange_rate: v })} error={errors.exchange_rate} />
                </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Declaration Status" name="declaration_status" type="select" value={formData.declaration_status} onChange={(v) => setFormData({ ...formData, declaration_status: v })} error={errors.declaration_status} options={DECLARATION_STATUS} required />
                <FormInput label="Remarks" name="remarks" type="text" value={formData.remarks} onChange={(v) => setFormData({ ...formData, remarks: v })} error={errors.remarks} />
              </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> Add Declaration</Button>
                </div>
            </form>
        </Modal>
    );
}