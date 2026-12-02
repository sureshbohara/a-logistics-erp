import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Package } from 'lucide-react';

export default function InventoryFormModal({ isOpen, onClose, onSuccess, allItems = [], warehouses = [] }) {
    const [formData, setFormData] = useState({
        warehouse_id: warehouses[0]?.value || '',
        item_name: '',
        category: 'General',
        unit: 'pcs',
        quantity: '',
        minimum_stock: 0,
        type: 'in',
        transaction_date: new Date().toISOString().split('T')[0],
        remarks: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({
                warehouse_id: warehouses[0]?.value || '',
                item_name: '',
                category: 'General',
                unit: 'pcs',
                quantity: '',
                minimum_stock: 0,
                type: 'in',
                transaction_date: new Date().toISOString().split('T')[0],
                remarks: '',
            });
            setErrors({});
        }
    }, [isOpen, warehouses]);

    const handleItemSelect = (itemName) => {
        const existingItem = allItems.find(i => i.item_name.toLowerCase() === itemName.toLowerCase());
        setFormData(prev => ({ ...prev, item_name: itemName }));
        
        if (existingItem) {
            setFormData(prev => ({
                ...prev,
                unit: existingItem.unit || 'pcs',
                category: existingItem.category || 'General',
                warehouse_id: existingItem.warehouse_id || prev.warehouse_id,
            }));
        }
    };

    const filteredItems = formData.item_name 
        ? allItems.filter(item => item.item_name.toLowerCase().includes(formData.item_name.toLowerCase()))
        : [];

    const isExactMatch = formData.item_name && allItems.find(i => i.item_name.toLowerCase() === formData.item_name.toLowerCase());

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('inventory.adjust'), formData, {
            preserveScroll: true,
            onSuccess: () => onSuccess(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Manual Stock Adjustment" size="xl">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg mb-2">
                    <Package className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">Add or adjust stock for inventory items.</p>
                </div>


            <div className="grid grid-cols-2 gap-4">

                <FormInput label="Warehouse" name="warehouse_id" type="select" value={formData.warehouse_id} onChange={v => setFormData({ ...formData, warehouse_id: v })} error={errors.warehouse_id} options={warehouses} required />
                
                <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Item Name * <span className="text-xs text-gray-500">(Select existing or type new)</span>
                    </label>
                    <input
                        type="text"
                        value={formData.item_name}
                        onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                        onFocus={(e) => e.target.select()}
                        placeholder="Start typing to search existing items..."
                        className="inputClass w-full"
                        required
                    />
                    {errors.item_name && <p className="text-xs text-red-500 mt-1">{errors.item_name}</p>}
                    
                    {formData.item_name && !isExactMatch && filteredItems.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                            {filteredItems.map((item) => (
                                <button key={item.id} type="button" onClick={() => handleItemSelect(item.item_name)} className="w-full px-3 py-2 text-left hover:bg-blue-50 dark:hover:bg-slate-600 border-b border-gray-100 dark:border-slate-600 last:border-0">
                                    <div className="font-medium text-sm text-gray-900 dark:text-white">{item.item_name}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">{item.category || 'General'} • {item.unit}</div>
                                </button>
                            ))}
                        </div>
                    )}
                    
                    {formData.item_name && !isExactMatch && filteredItems.length === 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-2">
                            <p className="text-xs text-blue-700 dark:text-blue-300">✨ New item will be created: <strong>{formData.item_name}</strong></p>
                        </div>
                    )}
                    
                    {isExactMatch && (
                        <div className="absolute z-10 w-full mt-1 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-2">
                            <p className="text-xs text-emerald-700 dark:text-emerald-300">✓ Existing item selected: <strong>{formData.item_name}</strong></p>
                        </div>
                    )}
                </div>
            </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormInput label="Category" name="category" value={formData.category} onChange={v => setFormData({ ...formData, category: v })} error={errors.category} placeholder="e.g., Electronics, Fuel" />
                    <FormInput label="Min. Stock" name="minimum_stock" type="number" step="0.01" value={formData.minimum_stock} onChange={v => setFormData({ ...formData, minimum_stock: Number(v) })} error={errors.minimum_stock} placeholder="Alert level" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormInput label="Unit" name="unit" value={formData.unit} onChange={v => setFormData({ ...formData, unit: v })} error={errors.unit} required placeholder="e.g., Ltrs, Pcs" />
                    <FormInput label="Transaction Type *" name="type" type="select" value={formData.type} onChange={v => setFormData({ ...formData, type: v })} error={errors.type} options={[{ value: 'in', label: 'Stock IN (Add)' }, { value: 'out', label: 'Stock OUT (Remove)' }, { value: 'adjustment', label: 'Adjustment' }]} required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormInput label="Quantity" name="quantity" type="number" step="0.01" value={formData.quantity} onChange={v => setFormData({ ...formData, quantity: Number(v) })} error={errors.quantity} required />
                    <FormInput label="Date" name="transaction_date" type="date" value={formData.transaction_date} onChange={v => setFormData({ ...formData, transaction_date: v })} error={errors.transaction_date} required />
                </div>

                <FormInput label="Remarks" name="remarks" type="text"  value={formData.remarks} onChange={v => setFormData({ ...formData, remarks: v })} error={errors.remarks} placeholder="Reason for adjustment..." />

                <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> Save Adjustment</Button>
                </div>
            </form>
        </Modal>
    );
}