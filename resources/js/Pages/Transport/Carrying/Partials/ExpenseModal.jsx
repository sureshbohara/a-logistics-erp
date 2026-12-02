import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, FileText, X, Upload } from 'lucide-react';

const EXPENSE_TYPES = [
    { value: 'labor_cost', label: 'Labor Cost' },
    { value: 'equipment_rental', label: 'Equipment Rental' },
    { value: 'fuel', label: 'Fuel' },
    { value: 'food_allowance', label: 'Food Allowance' },
    { value: 'miscellaneous', label: 'Miscellaneous' },
];

export default function ExpenseModal({ isOpen, onClose, carryingOperation, currencies = [] }) {
    const [formData, setFormData] = useState({
        expense_type: 'labor_cost',
        description: '',
        quantity: '',
        unit: '',
        unit_cost: '',
        amount: '',
        currency_id: currencies[0]?.id ?? '',
        exchange_rate: 1,
        expense_date: new Date().toISOString().split('T')[0],
        receipt_file: null,
    });
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData({
                expense_type: 'labor_cost',
                description: '',
                quantity: '',
                unit: '',
                unit_cost: '',
                amount: '',
                currency_id: currencies[0]?.id ?? '',
                exchange_rate: 1,
                expense_date: new Date().toISOString().split('T')[0],
                receipt_file: null,
            });
            setErrors({});
            setProcessing(false);
        }
    }, [isOpen, currencies]);

    const handleCalcChange = (field, value) => {
        const qty = field === 'quantity' ? parseFloat(value) || 0 : parseFloat(formData.quantity) || 0;
        const cost = field === 'unit_cost' ? parseFloat(value) || 0 : parseFloat(formData.unit_cost) || 0;
        
        setFormData(prev => ({
            ...prev,
            [field]: value,
            amount: (qty * cost).toFixed(2)
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFormData(prev => ({ ...prev, receipt_file: file }));
        setErrors(prev => ({ ...prev, receipt_file: null }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = new FormData();
        payload.append('expense_type', formData.expense_type);
        payload.append('description', formData.description);
        payload.append('quantity', formData.quantity);
        payload.append('unit', formData.unit);
        payload.append('unit_cost', formData.unit_cost);
        payload.append('amount', formData.amount);
        payload.append('currency_id', formData.currency_id);
        payload.append('exchange_rate', formData.exchange_rate);
        payload.append('expense_date', formData.expense_date);
        if (formData.receipt_file) payload.append('receipt_file', formData.receipt_file);

        setProcessing(true);
        router.post(route('transport.carrying.expenses.store', carryingOperation.id), payload, {
            forceFormData: true,
            preserveScroll: true,
            

            only: ['carryingOperation'],
            preserveState: false,
            
            onSuccess: () => {
                setProcessing(false);
                onClose();
            },
            onError: (err) => {
                setErrors(err);
                setProcessing(false);
            },
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Expense" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Expense Type *" name="expense_type" type="select" value={formData.expense_type} onChange={(v) => setFormData({ ...formData, expense_type: v })} error={errors.expense_type} options={EXPENSE_TYPES} required />
                <FormInput label="Description" name="description" value={formData.description} onChange={(v) => setFormData({ ...formData, description: v })} error={errors.description} placeholder="e.g., Forklift rental for 4 hours" />
               </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Quantity" name="quantity" type="number" step="0.01" value={formData.quantity} onChange={(v) => handleCalcChange('quantity', v)} error={errors.quantity} placeholder="e.g., 4" />
                    <FormInput label="Unit" name="unit" value={formData.unit} onChange={(v) => setFormData({ ...formData, unit: v })} error={errors.unit} placeholder="e.g., hrs, pcs" />
                    <FormInput label="Unit Cost" name="unit_cost" type="number" step="0.01" value={formData.unit_cost} onChange={(v) => handleCalcChange('unit_cost', v)} error={errors.unit_cost} placeholder="e.g., 1500" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Total Amount *" name="amount" type="number" step="0.01" value={formData.amount} onChange={(v) => setFormData({ ...formData, amount: v })} error={errors.amount} required />
                    <FormInput label="Currency *" name="currency_id" type="select" value={formData.currency_id} onChange={(v) => setFormData({ ...formData, currency_id: v })} error={errors.currency_id} options={currencies.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))} required />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.000001" value={formData.exchange_rate} onChange={(v) => setFormData({ ...formData, exchange_rate: v })} error={errors.exchange_rate} />
                    <FormInput label="Expense Date *" name="expense_date" type="date" value={formData.expense_date} onChange={(v) => setFormData({ ...formData, expense_date: v })} error={errors.expense_date} required />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Receipt File (Optional)</label>
                    <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-3 text-center hover:border-purple-400 transition-colors bg-gray-50 dark:bg-slate-800/50">
                        {formData.receipt_file ? (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 min-w-0">
                                    <FileText className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                                    <div className="text-left min-w-0">
                                        <p className="text-xs font-medium truncate text-gray-900 dark:text-white">{formData.receipt_file.name}</p>
                                        <p className="text-[10px] text-gray-500">{(formData.receipt_file.size / 1024).toFixed(1)} KB</p>
                                    </div>
                                </div>
                                <button type="button" onClick={() => setFormData(prev => ({ ...prev, receipt_file: null }))} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded flex-shrink-0">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <label className="cursor-pointer block py-1">
                                <Upload className="w-6 h-6 mx-auto mb-1 text-gray-400" />
                                <p className="text-xs text-gray-600 dark:text-gray-300">Click to upload receipt</p>
                                <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} />
                            </label>
                        )}
                    </div>
                    {errors.receipt_file && <p className="text-xs text-red-500 mt-1">{errors.receipt_file}</p>}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary" disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Saving...' : 'Add Expense'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}