import React from 'react';
import { Plus, Trash2, Receipt } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function ExpenseItemsEditor({ items = [], onChange, errors = {} }) {
    const addItem = () => {
        onChange([
            ...items,
            {
                item_description: '',
                quantity: 1,
                unit: 'pcs',
                unit_price: 0,
                receipt_number: '',
                receipt_date: '',
                remarks: '',
            },
        ]);
    };

    const removeItem = (index) => {
        onChange(items.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const updated = [...items];
        updated[index] = { ...updated[index], [field]: value };
        onChange(updated);
    };

    const calculateTotal = (item) => {
        return ((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)).toFixed(2);
    };

    const grandTotal = items.reduce((sum, item) => sum + Number(calculateTotal(item)), 0).toFixed(2);

    return (
        <div className="space-y-4">
     
            <div className="hidden md:grid grid-cols-12 gap-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-2">
                <div className="col-span-4">Description</div>
                <div className="col-span-1 text-center">Qty</div>
                <div className="col-span-1 text-center">Unit</div>
                <div className="col-span-2 text-right">Unit Price</div>
                <div className="col-span-2 text-right">Total</div>
                <div className="col-span-1 text-center">Receipt #</div>
                <div className="col-span-1"></div>
            </div>

            {items.length > 0 ? items.map((item, i) => (
                <div key={i} className="group relative grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all">
                    
                    {/* Description */}
                    <div className="col-span-12 md:col-span-4">
                        <label className="md:hidden text-xs font-medium text-gray-500 mb-1 block">Description *</label>
                        <input 
                            type="text" 
                            placeholder="e.g., Client Lunch, Taxi fare" 
                            value={item.item_description} 
                            onChange={(e) => updateItem(i, 'item_description', e.target.value)} 
                            className="form-input text-sm w-full font-medium" 
                            required 
                        />
                        {errors[`items.${i}.item_description`] && <p className="text-xs text-red-500 mt-1">{errors[`items.${i}.item_description`]}</p>}
                    </div>

                    {/* Qty */}
                    <div className="col-span-6 md:col-span-1">
                        <label className="md:hidden text-xs font-medium text-gray-500 mb-1 block">Qty *</label>
                        <input 
                            type="number" 
                            min="0.01" 
                            step="0.01" 
                            value={item.quantity} 
                            onChange={(e) => updateItem(i, 'quantity', e.target.value)} 
                            className="form-input text-sm w-full text-center" 
                        />
                    </div>

                    {/* Unit */}
                    <div className="col-span-6 md:col-span-1">
                        <label className="md:hidden text-xs font-medium text-gray-500 mb-1 block">Unit *</label>
                        <input 
                            type="text" 
                            placeholder="pcs" 
                            value={item.unit} 
                            onChange={(e) => updateItem(i, 'unit', e.target.value)} 
                            className="form-input text-sm w-full text-center" 
                        />
                    </div>

                    {/* Unit Price */}
                    <div className="col-span-6 md:col-span-2">
                        <label className="md:hidden text-xs font-medium text-gray-500 mb-1 block">Unit Price *</label>
                        <input 
                            type="number" 
                            min="0" 
                            step="0.01" 
                            value={item.unit_price} 
                            onChange={(e) => updateItem(i, 'unit_price', e.target.value)} 
                            className="form-input text-sm w-full text-right" 
                        />
                    </div>

                    {/* Total (Read-only) */}
                    <div className="col-span-6 md:col-span-2 flex md:block items-center justify-between md:justify-end">
                        <span className="md:hidden text-xs font-medium text-gray-500">Total:</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded">
                            {calculateTotal(item)}
                        </span>
                    </div>

                    {/* Receipt Number */}
                    <div className="col-span-6 md:col-span-1">
                        <label className="md:hidden text-xs font-medium text-gray-500 mb-1 block">Receipt #</label>
                        <div className="relative">
                            <Receipt className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder="Bill #" 
                                value={item.receipt_number} 
                                onChange={(e) => updateItem(i, 'receipt_number', e.target.value)} 
                                className="form-input text-sm w-full pl-7" 
                            />
                        </div>
                    </div>

                    {/* Remove Button */}
                    <div className="col-span-6 md:col-span-1 flex items-center justify-end">
                        <button 
                            type="button" 
                            onClick={() => removeItem(i)} 
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Remove item"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Mobile-only extra fields */}
                    <div className="col-span-12 md:hidden grid grid-cols-2 gap-3 pt-3 border-t border-gray-100 dark:border-slate-700 mt-2">
                        <div>
                            <label className="text-xs font-medium text-gray-500 mb-1 block">Receipt Date</label>
                            <input type="date" value={item.receipt_date} onChange={(e) => updateItem(i, 'receipt_date', e.target.value)} className="form-input text-sm w-full" />
                        </div>
                        <div className="col-span-2">
                            <label className="text-xs font-medium text-gray-500 mb-1 block">Remarks</label>
                            <input type="text" value={item.remarks} onChange={(e) => updateItem(i, 'remarks', e.target.value)} className="form-input text-sm w-full" placeholder="Optional notes" />
                        </div>
                    </div>
                </div>
            )) : (
                <div className="text-center py-12 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl bg-gray-50 dark:bg-slate-800/50">
                    <Receipt className="w-10 h-10 mx-auto text-gray-300 dark:text-slate-600 mb-2" />
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No expense items added yet.</p>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">Click the button below to add your first item.</p>
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-center pt-4 border-t border-gray-200 dark:border-slate-700 gap-4">
                <Button type="button" variant="secondary" size="sm" onClick={addItem} className="w-full md:w-auto">
                    <Plus className="w-4 h-4 mr-1.5" /> Add Expense Item
                </Button>
                
                <div className="flex items-center gap-6 bg-gray-50 dark:bg-slate-800 px-6 py-3 rounded-xl border border-gray-200 dark:border-slate-700 w-full md:w-auto justify-between md:justify-end">
                    <div className="text-right">
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Total Amount</p>
                        <p className="text-xl font-bold text-gray-900 dark:text-white">{Number(grandTotal).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    </div>
                </div>
            </div>
            {errors.items && <p className="text-xs text-red-500 text-center">{errors.items}</p>}
        </div>
    );
}