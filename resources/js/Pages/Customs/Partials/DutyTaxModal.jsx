import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Info } from 'lucide-react';
import { TAX_TYPES, RATE_TYPES } from '@/constants/options';

export default function DutyTaxModal({ isOpen, onClose, customsCase, currencies = [], hsCodes = [] }) {
    const items = customsCase.items ?? [];
    
    const [formData, setFormData] = useState({
        customs_item_id: '',
        tax_type: 'customs_duty',
        hs_code: '',
        taxable_value: 0,
        tax_rate: 0,
        rate_type: 'percentage',
        tax_amount: 0,
        currency_id: currencies[0]?.id ?? '',
        exchange_rate: 1,
        calculation_date: new Date().toISOString().split('T')[0],
        calculation_notes: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({
                customs_item_id: '',
                tax_type: 'customs_duty',
                hs_code: '',
                taxable_value: 0,
                tax_rate: 0,
                rate_type: 'percentage',
                tax_amount: 0,
                currency_id: currencies[0]?.id ?? '',
                exchange_rate: 1,
                calculation_date: new Date().toISOString().split('T')[0],
                calculation_notes: '',
            });
            setErrors({});
        }
    }, [isOpen, currencies]);


    const handleItemChange = (itemId) => {
        const selectedItem = items.find(i => i.id === itemId);
        setFormData(prev => ({
            ...prev,
            customs_item_id: itemId,
            hs_code: selectedItem?.hs_code || prev.hs_code,
        }));
    };

    const recalcTax = (taxableValue, taxRate) => {
        const val = parseFloat(taxableValue) || 0;
        const rate = parseFloat(taxRate) || 0;
        const amount = formData.rate_type === 'percentage' ? (val * (rate / 100)) : (val * rate);
        
        setFormData(prev => ({
            ...prev,
            taxable_value: taxableValue,
            tax_rate: taxRate,
            tax_amount: amount.toFixed(2)
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('customs.cases.duty-taxes.store', customsCase.id), formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Duty / Tax" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                


                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Customs Item (optional)" 
                        name="customs_item_id" 
                        type="select" 
                        value={formData.customs_item_id} 
                        onChange={handleItemChange}
                        error={errors.customs_item_id} 
                        options={[{ value: '', label: '— Select Item —' }, ...items.map(i => ({ value: i.id, label: `#${i.item_sequence} ${i.item_description}` }))]} 
                    />
                    <FormInput 
                        label="Tax Type" 
                        name="tax_type" 
                        type="select" 
                        value={formData.tax_type} 
                        onChange={(v) => setFormData({ ...formData, tax_type: v })} 
                        error={errors.tax_type} 
                        options={TAX_TYPES} 
                        required 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    
                    <FormInput 
                        label="HS Code" 
                        name="hs_code" 
                        type="select"
                        value={formData.hs_code} 
                        onChange={(v) => setFormData({ ...formData, hs_code: v })} 
                        error={errors.hs_code} 
                        options={[
                            { value: '', label: '— Select HS Code —' }, 
                            ...hsCodes.map(h => ({ 
                                value: h.hs_code, 
                                label: `${h.hs_code} - ${h.description}` 
                            }))
                        ]} 
                    />
                    <FormInput 
                        label="Rate Type" 
                        name="rate_type" 
                        type="select" 
                        value={formData.rate_type} 
                        onChange={(v) => setFormData({ ...formData, rate_type: v })} 
                        error={errors.rate_type} 
                        options={RATE_TYPES} 
                        required 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Taxable Value" name="taxable_value" type="number" step="0.01" value={formData.taxable_value} onChange={(v) => recalcTax(v, formData.tax_rate)} error={errors.taxable_value} required />
                    <FormInput label="Tax Rate" name="tax_rate" type="number" step="0.01" value={formData.tax_rate} onChange={(v) => recalcTax(formData.taxable_value, v)} error={errors.tax_rate} required />
                    <FormInput label="Tax Amount" name="tax_amount" type="number" step="0.01" value={formData.tax_amount} onChange={(v) => setFormData({ ...formData, tax_amount: v })} error={errors.tax_amount} required />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Currency" name="currency_id" type="select" value={formData.currency_id} onChange={(v) => setFormData({ ...formData, currency_id: v })} error={errors.currency_id} options={currencies.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))} required />
                    <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.000001" value={formData.exchange_rate} onChange={(v) => setFormData({ ...formData, exchange_rate: v })} error={errors.exchange_rate} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Calculation Date" name="calculation_date" type="date" value={formData.calculation_date} onChange={(v) => setFormData({ ...formData, calculation_date: v })} error={errors.calculation_date} required />
                    <FormInput label="Calculation Notes" name="calculation_notes" type="text" value={formData.calculation_notes} onChange={(v) => setFormData({ ...formData, calculation_notes: v })} error={errors.calculation_notes} />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> Add Duty/Tax
                    </Button>
                </div>
            </form>
        </Modal>
    );
}