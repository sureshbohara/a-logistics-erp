import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Info } from 'lucide-react';
import { COST_TYPES, COST_STATUS_OPTIONS } from '@/constants/options';

const toDate = (v) => (v ? String(v).slice(0, 10) : '');

const emptyForm = {
    supplier_id: '',
    cost_type: '',
    description: '',
    amount: '',
    currency_id: '',
    exchange_rate: 1,
    cost_date: new Date().toISOString().split('T')[0],
    invoice_number: '',
    status: 'pending',
};

export default function CostModal({ isOpen, onClose, shipment, suppliers = [], currencies = [], cost = null }) {
    const isEdit = !!cost;

    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        if (cost) {
            setFormData({
                supplier_id: cost.supplier_id ?? '',
                cost_type: cost.cost_type ?? '',
                description: cost.description ?? '',
                amount: cost.amount ?? '',
                currency_id: cost.currency_id ?? (currencies[0]?.id ?? currencies[0]?.value ?? ''),
                exchange_rate: cost.exchange_rate ?? 1,
                cost_date: toDate(cost.cost_date) || new Date().toISOString().split('T')[0],
                invoice_number: cost.invoice_number ?? '',
                status: cost.status ?? 'pending',
            });
        } else {
            setFormData({
                ...emptyForm,
                currency_id: currencies[0]?.id ?? currencies[0]?.value ?? '',
            });
        }

        setErrors({});
        setProcessing(false);
    }, [isOpen, cost, currencies]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setProcessing(true);

        const payload = {
            ...formData,
            job_id: shipment.job_id || shipment.id,
        };

        const url = isEdit
            ? route('shipment.costs.update', { shipment: shipment.id, cost: cost.id })
            : route('shipment.costs.store', shipment.id);

        const options = {
            preserveScroll: true,
            onSuccess: () => { setProcessing(false); onClose(); },
            onError: (err) => { setErrors(err); setProcessing(false); },
            onFinish: () => setProcessing(false),
        };

        if (isEdit) {
            router.put(url, payload, options);
        } else {
            router.post(url, payload, options);
        }
    };

    const supplierOptions = suppliers.map(s => ({
        value: String(s.value ?? s.id ?? ''),
        label: s.label ?? s.company_name ?? '',
    }));

    const currencyOptions = currencies.map(c => ({
        value: String(c.id ?? c.value ?? ''),
        label: c.label ?? `${c.code} - ${c.name}`,
    }));

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Freight Cost' : 'Add Freight Cost'} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-blue-700 dark:text-blue-300">
                        <p className="font-semibold">Supplier Cost Entry:</p>
                        <p>Record expenses paid to suppliers (carriers, agents, customs, etc.) for this shipment.
                           <strong> Amount</strong> = supplier ko bill amount, <strong>Invoice #</strong> = supplier ko invoice number.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Supplier (Who are you paying?)" name="supplier_id" type="select" value={formData.supplier_id} onChange={(v) => setFormData({ ...formData, supplier_id: v })} error={errors.supplier_id} options={[{ value: '', label: '— Select Supplier —' }, ...supplierOptions]} placeholder="e.g., Maersk, Emirates" />
                    <FormInput label="Cost Type (Category)" name="cost_type" type="select" value={formData.cost_type} onChange={(v) => setFormData({ ...formData, cost_type: v })} error={errors.cost_type} options={COST_TYPES} required />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Amount (Supplier Bill)" name="amount" type="number" step="0.01" value={formData.amount} onChange={(v) => setFormData({ ...formData, amount: v })} error={errors.amount} required placeholder="e.g., 2500.00" />
                    <FormInput label="Currency" name="currency_id" type="select" value={formData.currency_id} onChange={(v) => setFormData({ ...formData, currency_id: v })} error={errors.currency_id} options={currencyOptions} required />
                    <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.000001" value={formData.exchange_rate} onChange={(v) => setFormData({ ...formData, exchange_rate: v })} error={errors.exchange_rate} placeholder="e.g., 1.00" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Cost Date" name="cost_date" type="date" value={formData.cost_date} onChange={(v) => setFormData({ ...formData, cost_date: v })} error={errors.cost_date} required />
                    <FormInput label="Supplier Invoice" name="invoice_number" value={formData.invoice_number} onChange={(v) => setFormData({ ...formData, invoice_number: v.toUpperCase() })} error={errors.invoice_number} placeholder="e.g., MAEU-INV-2026-001" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Status" name="status" type="select" value={formData.status} onChange={(v) => setFormData({ ...formData, status: v })} error={errors.status} options={COST_STATUS_OPTIONS} required />
                    <FormInput label="Description" name="description" value={formData.description} onChange={(v) => setFormData({ ...formData, description: v })} error={errors.description} placeholder="e.g., 20ft container to Dubai" />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {isEdit ? 'Update Cost' : 'Add Cost'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}