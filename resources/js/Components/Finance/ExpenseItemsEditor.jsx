import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function ExpenseItemsEditor({ items, onChange, errors }) {
    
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
                remarks: '' 
            }
        ]);
    };

    const removeItem = (index) => {
        onChange(items.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const newItems = [...items];
        newItems[index] = { 
            ...newItems[index], 
            [field]: value 
        };
        onChange(newItems);
    };

    return (
        <div className="space-y-4">
            {items.map((item, index) => (
                <div 
                    key={item.id || `item-${index}`} 
                    className="p-4 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 space-y-3"
                >
                    <div className="flex justify-between items-center">
                        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Item {index + 1}
                        </h4>
                        {items.length > 1 && (
                            <button 
                                type="button" 
                                onClick={() => removeItem(index)} 
                                className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1.5 rounded transition-colors"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <FormInput
                            label="Description *"
                            value={item.item_description || ''}
                            onChange={(v) => updateItem(index, 'item_description', v)}
                            error={errors?.[`items.${index}.item_description`]}
                            placeholder="e.g., Client lunch"
                        />
                        <FormInput
                            label="Receipt Number"
                            value={item.receipt_number || ''}
                            onChange={(v) => updateItem(index, 'receipt_number', v)}
                            error={errors?.[`items.${index}.receipt_number`]}
                            placeholder="e.g., RCP-001"
                        />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <FormInput
                            label="Qty *"
                            type="number"
                            step="0.01"
                            value={item.quantity || 0}
                            onChange={(v) => updateItem(index, 'quantity', v)}
                            error={errors?.[`items.${index}.quantity`]}
                        />
                        <FormInput
                            label="Unit *"
                            value={item.unit || 'pcs'}
                            onChange={(v) => updateItem(index, 'unit', v)}
                            error={errors?.[`items.${index}.unit`]}
                            placeholder="pcs"
                        />
                        <FormInput
                            label="Unit Price *"
                            type="number"
                            step="0.01"
                            value={item.unit_price || 0}
                            onChange={(v) => updateItem(index, 'unit_price', v)}
                            error={errors?.[`items.${index}.unit_price`]}
                        />
                        <FormInput
                            label="Receipt Date"
                            type="date"
                            value={item.receipt_date || ''}
                            onChange={(v) => updateItem(index, 'receipt_date', v)}
                            error={errors?.[`items.${index}.receipt_date`]}
                        />
                    </div>

                    <FormInput
                        label="Remarks"
                        value={item.remarks || ''}
                        onChange={(v) => updateItem(index, 'remarks', v)}
                        error={errors?.[`items.${index}.remarks`]}
                        placeholder="Any additional notes..."
                    />
                </div>
            ))}

            <Button type="button" variant="secondary" size="sm" onClick={addItem} className="w-full">
                <Plus className="w-4 h-4 mr-1.5" /> Add Expense Item
            </Button>
        </div>
    );
}