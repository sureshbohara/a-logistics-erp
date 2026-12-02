import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

export default function ItemModal({ isOpen, onClose, customsCase, currencies = [], hsCodes = [], countries = [] }) {
    const [formData, setFormData] = useState({
        item_sequence: (customsCase.items?.length ?? 0) + 1,
        item_description: '',
        hs_code: '',
        hs_code_id: '',
        country_of_origin_id: '',
        quantity: 1,
        unit: 'pcs',
        unit_value: 0,
        total_value: 0,
        currency_id: currencies[0]?.id ?? '',
        gross_weight: '',
        net_weight: '',
        remarks: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({
                item_sequence: (customsCase.items?.length ?? 0) + 1,
                item_description: '',
                hs_code: '',
                hs_code_id: '',
                country_of_origin_id: '',
                quantity: 1,
                unit: 'pcs',
                unit_value: 0,
                total_value: 0,
                currency_id: currencies[0]?.id ?? '',
                gross_weight: '',
                net_weight: '',
                remarks: '',
            });
            setErrors({});
        }
    }, [isOpen, customsCase, currencies]);

    const handleQuantityOrValueChange = (field, value) => {
        const qty = field === 'quantity' ? parseFloat(value) || 0 : parseFloat(formData.quantity) || 0;
        const val = field === 'unit_value' ? parseFloat(value) || 0 : parseFloat(formData.unit_value) || 0;
        
        setFormData(prev => ({
            ...prev,
            [field]: value,
            total_value: (qty * val).toFixed(2)
        }));
    };

    const handleHsCodeChange = (hsCodeId) => {
        const hsCode = hsCodes.find(h => h.id === hsCodeId);
        setFormData(prev => ({
            ...prev,
            hs_code_id: hsCodeId,
            hs_code: hsCode?.hs_code || prev.hs_code,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('customs.cases.items.store', customsCase.id), formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Customs Item" size="lg">

            <form onSubmit={handleSubmit} className="space-y-2">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <FormInput label="Sequence" name="item_sequence" type="number" value={formData.item_sequence} onChange={(v) => setFormData({ ...formData, item_sequence: v })} error={errors.item_sequence} required />
                    <FormInput label="HS Code" name="hs_code_id" type="select" value={formData.hs_code_id} onChange={handleHsCodeChange} error={errors.hs_code_id} options={[{ value: '', label: '— Select —' }, ...hsCodes.map(h => ({ value: h.id, label: `${h.hs_code} - ${h.description}` }))]} />
                    <FormInput label="HS Code Text" name="hs_code" value={formData.hs_code} onChange={(v) => setFormData({ ...formData, hs_code: v })} error={errors.hs_code} required placeholder="e.g., 8471.30.10" />
                </div>

                

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <FormInput label="Country of Origin" name="country_of_origin_id" type="select" value={formData.country_of_origin_id} onChange={(v) => setFormData({ ...formData, country_of_origin_id: v })} error={errors.country_of_origin_id} options={[{ value: '', label: '— Select —' }, ...countries.map(c => ({ value: c.id, label: c.country_name }))]} />
                    <FormInput label="Currency" name="currency_id" type="select" value={formData.currency_id} onChange={(v) => setFormData({ ...formData, currency_id: v })} error={errors.currency_id} options={currencies.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))} required />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <FormInput label="Quantity" name="quantity" type="number" step="0.01" value={formData.quantity} onChange={(v) => handleQuantityOrValueChange('quantity', v)} error={errors.quantity} required />
                    <FormInput label="Unit" name="unit" value={formData.unit} onChange={(v) => setFormData({ ...formData, unit: v })} error={errors.unit} required placeholder="e.g., pcs, kg, ltr" />
                    <FormInput label="Unit Value" name="unit_value" type="number" step="0.01" value={formData.unit_value} onChange={(v) => handleQuantityOrValueChange('unit_value', v)} error={errors.unit_value} required />
                </div>

                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Total Value:</span>
                        <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{Number(formData.total_value).toFixed(2)}</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <FormInput label="Gross Weight (kg)" name="gross_weight" type="number" step="0.01" value={formData.gross_weight} onChange={(v) => setFormData({ ...formData, gross_weight: v })} error={errors.gross_weight} placeholder="e.g., 1500.50" />
                    <FormInput label="Net Weight (kg)" name="net_weight" type="number" step="0.01" value={formData.net_weight} onChange={(v) => setFormData({ ...formData, net_weight: v })} error={errors.net_weight} placeholder="e.g., 1450.00" />
                </div>
              
               <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                 <FormInput label="Item Description" name="item_description" type="textarea" rows={2} value={formData.item_description} onChange={(v) => setFormData({ ...formData, item_description: v })} error={errors.item_description} required placeholder="Detailed description of goods..." />
                 <FormInput label="Remarks" name="remarks" type="textarea" rows={2} value={formData.remarks} onChange={(v) => setFormData({ ...formData, remarks: v })} error={errors.remarks} />
               </div>

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> Add Item</Button>
                </div>
            </form>
        </Modal>
    );
}