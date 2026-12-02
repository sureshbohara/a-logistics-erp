import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Info } from 'lucide-react';
import { COST_TYPES, COST_STATUS_OPTIONS } from '@/constants/options';

export default function CostModal({ isOpen, onClose, shipment, suppliers = [], currencies = [] }) {
    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        supplier_id: '',
        cost_type: '',
        description: '',
        amount: '',
        currency_id: currencies[0]?.id ?? '',
        exchange_rate: 1,
        cost_date: today,
        invoice_number: '',
        status: 'pending',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({
                supplier_id: '',
                cost_type: '',
                description: '',
                amount: '',
                currency_id: currencies[0]?.id ?? '',
                exchange_rate: 1,
                cost_date: today,
                invoice_number: '',
                status: 'pending',
            });
            setErrors({});
        }
    }, [isOpen, currencies, today]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = { 
            ...formData, 
            job_id: shipment.job_id || shipment.id  
        };
        
        router.post(route('shipment.costs.store', shipment.id), payload, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Freight Cost" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">

        
                <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-blue-700 dark:text-blue-300">
                        <p className="font-semibold">Supplier Cost Entry:</p>
                        <p>Record expenses paid to suppliers (carriers, agents, customs, etc.) for this shipment. 
                           <strong> Amount</strong> = supplier को bill amount, <strong>Invoice #</strong> = supplier को invoice number।</p>
                    </div>
                </div>

          
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Supplier (Who are you paying?)" 
                        name="supplier_id" 
                        type="select" 
                        value={formData.supplier_id} 
                        onChange={(v) => setFormData({ ...formData, supplier_id: v })} 
                        error={errors.supplier_id} 
                        options={[
                            { value: '', label: '— Select Supplier —' },
                            ...suppliers.map(s => ({ value: s.id, label: s.company_name }))
                        ]} 
                        placeholder="e.g., Maersk, Emirates"
                    />
                    <FormInput 
                        label="Cost Type (Category)" 
                        name="cost_type" 
                        type="select"
                        value={formData.cost_type} 
                        onChange={(v) => setFormData({ ...formData, cost_type: v })} 
                        error={errors.cost_type} 
                        options={COST_TYPES}
                        required 
                    />
                </div>

             
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput 
                        label="Amount (Supplier Bill)" 
                        name="amount" 
                        type="number" 
                        step="0.01"
                        value={formData.amount} 
                        onChange={(v) => setFormData({ ...formData, amount: v })} 
                        error={errors.amount} 
                        required 
                        placeholder="e.g., 2500.00"
                    />
                    <FormInput 
                        label="Currency" 
                        name="currency_id" 
                        type="select" 
                        value={formData.currency_id} 
                        onChange={(v) => setFormData({ ...formData, currency_id: v })} 
                        error={errors.currency_id} 
                        options={currencies.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))} 
                        required 
                    />
                    <FormInput 
                        label="Exchange Rate" 
                        name="exchange_rate" 
                        type="number" 
                        step="0.000001"
                        value={formData.exchange_rate} 
                        onChange={(v) => setFormData({ ...formData, exchange_rate: v })} 
                        error={errors.exchange_rate} 
                        placeholder="e.g., 1.00 (1 USD = 1 USD)"
                    />
                </div>

               
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Cost Date" 
                        name="cost_date" 
                        type="date" 
                        value={formData.cost_date} 
                        onChange={(v) => setFormData({ ...formData, cost_date: v })} 
                        error={errors.cost_date} 
                        required 
                    />
                    <FormInput 
                        label="Supplier Invoice #" 
                        name="invoice_number" 
                        value={formData.invoice_number} 
                        onChange={(v) => setFormData({ ...formData, invoice_number: v.toUpperCase() })} 
                        error={errors.invoice_number} 
                        placeholder="e.g., MAEU-INV-2026-001"
                    />
                </div>

               
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Status" 
                        name="status" 
                        type="select" 
                        value={formData.status} 
                        onChange={(v) => setFormData({ ...formData, status: v })} 
                        error={errors.status} 
                        options={COST_STATUS_OPTIONS} 
                        required 
                    />
                    <FormInput 
                        label="Description" 
                        name="description" 
                        value={formData.description} 
                        onChange={(v) => setFormData({ ...formData, description: v })} 
                        error={errors.description} 
                        placeholder="e.g., 20ft container to Dubai"
                    />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> Add Cost
                    </Button>
                </div>
            </form>
        </Modal>
    );
}