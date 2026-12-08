import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, ArrowRight, Plus, Trash2 } from 'lucide-react';

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'in_transit', label: 'In Transit' },
    { value: 'received', label: 'Received' },
    { value: 'cancelled', label: 'Cancelled' },
];

export default function StockTransferFormModal({ isOpen, onClose, editing, onSuccess, warehouses = [] }) {
    const isEdit = !!editing;

    const [formData, setFormData] = useState({
        from_warehouse_id: '',
        to_warehouse_id: '',
        transfer_date: new Date().toISOString().split('T')[0],
        status: 'draft',
        remarks: '',
        items: [],
    });

    const [inventoryItems, setInventoryItems] = useState([]);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                from_warehouse_id: editing.from_warehouse_id || '',
                to_warehouse_id: editing.to_warehouse_id || '',
                transfer_date: editing.transfer_date || new Date().toISOString().split('T')[0],
                status: editing.status || 'draft',
                remarks: editing.remarks || '',
                items: editing.items?.map(i => ({
                    inventory_item_id: i.inventory_item_id,
                    quantity: i.quantity,
                    remarks: i.remarks || '',
                })) || [],
            });
        } else {
            setFormData({
                from_warehouse_id: '',
                to_warehouse_id: '',
                transfer_date: new Date().toISOString().split('T')[0],
                status: 'draft',
                remarks: '',
                items: [],
            });
        }
        setInventoryItems([]);
        setErrors({});
    }, [editing, isOpen]);

    useEffect(() => {
        if (formData.from_warehouse_id) {
            const url = route('inventory.stock-transfers.warehouse-items', formData.from_warehouse_id);
            fetch(url)
                .then((response) => response.json())
                .then((data) => setInventoryItems(data))
                .catch(() => setInventoryItems([]));
        } else {
            setInventoryItems([]);
        }
    }, [formData.from_warehouse_id]);

    const addItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, { inventory_item_id: '', quantity: 1, remarks: '' }],
        });
    };

    const removeItem = (index) => {
        setFormData({
            ...formData,
            items: formData.items.filter((_, i) => i !== index),
        });
    };

    const updateItem = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;
        setFormData({ ...formData, items: newItems });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('inventory.stock-transfers.update', editing.id)
            : route('inventory.stock-transfers.store');

        router[isEdit ? 'put' : 'post'](url, formData, {
            preserveScroll: true,
            onSuccess: () => onSuccess(),
            onError: (err) => setErrors(err),
        });
    };

    const availableWarehouses = warehouses.filter(w => w.value !== formData.from_warehouse_id);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Stock Transfer' : 'New Stock Transfer'} size="xl">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <ArrowRight className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                        Transfer stock between warehouses. "In Transit" will auto-deduct from source.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput
                        label="From Warehouse"
                        name="from_warehouse_id"
                        type="select"
                        value={formData.from_warehouse_id}
                        onChange={(v) => setFormData({ ...formData, from_warehouse_id: v, items: [] })}
                        error={errors.from_warehouse_id}
                        options={warehouses}
                        required
                    />
                    <FormInput
                        label="To Warehouse"
                        name="to_warehouse_id"
                        type="select"
                        value={formData.to_warehouse_id}
                        onChange={(v) => setFormData({ ...formData, to_warehouse_id: v })}
                        error={errors.to_warehouse_id}
                        options={[{ value: '', label: '— Select —' }, ...availableWarehouses]}
                        required
                    />
                    <FormInput
                        label="Transfer Date"
                        name="transfer_date"
                        type="date"
                        value={formData.transfer_date}
                        onChange={(v) => setFormData({ ...formData, transfer_date: v })}
                        error={errors.transfer_date}
                        required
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
                    options={STATUS_OPTIONS}
                    required
                />

                <FormInput
                    label="Remarks"
                    name="remarks"
                    type="text"
                    value={formData.remarks}
                    onChange={(v) => setFormData({ ...formData, remarks: v })}
                    error={errors.remarks}
                />
            </div>

                <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-gray-900 dark:text-white">Items to Transfer</h4>
                        <Button type="button" variant="outline" size="sm" onClick={addItem} disabled={!formData.from_warehouse_id}>
                            <Plus className="w-4 h-4 mr-1" /> Add Item
                        </Button>
                    </div>

                    {formData.items.length === 0 ? (
                        <p className="text-sm text-gray-500 text-center py-4">No items added yet</p>
                    ) : (
                        <div className="space-y-3">
                            {formData.items.map((item, index) => (
                                <div key={index} className="grid grid-cols-12 gap-2 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                    <div className="col-span-6">
                                        <label className="text-xs text-gray-600 dark:text-gray-400">Item *</label>
                                        <select
                                            value={item.inventory_item_id}
                                            onChange={(e) => updateItem(index, 'inventory_item_id', e.target.value)}
                                            className="inputClass text-sm"
                                            required
                                        >
                                            <option value="">Select Item</option>
                                            {inventoryItems.map(inv => (
                                                <option key={inv.value} value={inv.value}>
                                                    {inv.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-span-3">
                                        <label className="text-xs text-gray-600 dark:text-gray-400">Quantity *</label>
                                        <input
                                            type="number"
                                            step="0.001"
                                            min="0.001"
                                            value={item.quantity}
                                            onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                            className="inputClass text-sm"
                                            required
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="text-xs text-gray-600 dark:text-gray-400">Remarks</label>
                                        <input
                                            type="text"
                                            value={item.remarks}
                                            onChange={(e) => updateItem(index, 'remarks', e.target.value)}
                                            className="inputClass text-sm"
                                        />
                                    </div>
                                    <div className="col-span-1 flex items-end">
                                        <button
                                            type="button"
                                            onClick={() => removeItem(index)}
                                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>


                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> 
                        {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}