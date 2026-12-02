import React from 'react';
import { Plus, Trash2, Hash, Percent } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function ItemsEditor({ items = [], onChange, errors = {}, chargeCodes = [], taxRates = [] }) {
    const addItem = () => {
        onChange([
            ...items,
            {
                charge_code_id: '',
                item_name: '',
                description: '',
                quantity: 1,
                unit: 'job',
                unit_price: 0,
                discount: 0,
                tax_id: '',
                tax_rate: 0,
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

    const handleChargeCodeChange = (index, chargeCodeId) => {
        const charge = chargeCodes.find(c => c.id === chargeCodeId);
        const updated = [...items];
        updated[index] = {
            ...updated[index],
            charge_code_id: chargeCodeId,
            item_name: charge?.charge_name || updated[index].item_name,
            unit_price: charge?.default_price || updated[index].unit_price,
        };
        onChange(updated);
    };

    const handleTaxChange = (index, taxId) => {
        const tax = taxRates.find(t => t.id === taxId);
        const updated = [...items];
        updated[index] = {
            ...updated[index],
            tax_id: taxId,
            tax_rate: tax?.rate || 0,
        };
        onChange(updated);
    };

    return (
        <div className="space-y-3">
            {/* Header */}
            <div className="hidden md:grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 dark:text-gray-400 px-2">
                <div className="col-span-3">Item</div>
                <div className="col-span-1">Qty</div>
                <div className="col-span-1">Unit</div>
                <div className="col-span-2">Unit Price</div>
                <div className="col-span-1">Disc.</div>
                <div className="col-span-2">Tax</div>
                <div className="col-span-1 text-center">Total</div>
                <div className="col-span-1"></div>
            </div>

            {/* Rows */}
            {items.length > 0 ? items.map((item, i) => {
                const line = (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
                const disc = Number(item.discount) || 0;
                const tax = ((line - disc) * (Number(item.tax_rate) || 0)) / 100;
                const total = line - disc + tax;

                return (
                    <div key={i} className="grid grid-cols-12 gap-2 items-start p-2 rounded-lg bg-gray-50 dark:bg-slate-900/40 border border-gray-200 dark:border-slate-700">
                        {/* Item name + charge code */}
                        <div className="col-span-12 md:col-span-3 space-y-1">
                            <select
                                value={item.charge_code_id}
                                onChange={(e) => handleChargeCodeChange(i, e.target.value)}
                                className="form-input text-sm"
                            >
                                <option value="">— Charge Code —</option>
                                {chargeCodes.map(c => (
                                    <option key={c.id} value={c.id}>{c.charge_code} - {c.charge_name}</option>
                                ))}
                            </select>
                            <input
                                type="text"
                                placeholder="Item name"
                                value={item.item_name}
                                onChange={(e) => updateItem(i, 'item_name', e.target.value)}
                                className="form-input text-sm"
                                required
                            />
                            {errors[`items.${i}.item_name`] && (
                                <p className="text-xs text-red-500">{errors[`items.${i}.item_name`]}</p>
                            )}
                        </div>

                        {/* Qty */}
                        <div className="col-span-4 md:col-span-1">
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.quantity}
                                onChange={(e) => updateItem(i, 'quantity', e.target.value)}
                                className="form-input text-sm"
                            />
                        </div>

                        {/* Unit */}
                        <div className="col-span-4 md:col-span-1">
                            <input
                                type="text"
                                value={item.unit}
                                onChange={(e) => updateItem(i, 'unit', e.target.value)}
                                className="form-input text-sm"
                            />
                        </div>

                        {/* Unit Price */}
                        <div className="col-span-4 md:col-span-2">
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.unit_price}
                                onChange={(e) => updateItem(i, 'unit_price', e.target.value)}
                                className="form-input text-sm"
                            />
                        </div>

                        {/* Discount */}
                        <div className="col-span-4 md:col-span-1">
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.discount}
                                onChange={(e) => updateItem(i, 'discount', e.target.value)}
                                className="form-input text-sm"
                            />
                        </div>

                        {/* Tax */}
                        <div className="col-span-6 md:col-span-2">
                            <select
                                value={item.tax_id}
                                onChange={(e) => handleTaxChange(i, e.target.value)}
                                className="form-input text-sm"
                            >
                                <option value="">— No Tax —</option>
                                {taxRates.map(t => (
                                    <option key={t.id} value={t.id}>{t.tax_name} ({t.rate}%)</option>
                                ))}
                            </select>
                        </div>

                        {/* Total */}
                        <div className="col-span-4 md:col-span-1 text-right font-semibold text-sm text-gray-900 dark:text-white pt-2">
                            {total.toFixed(2)}
                        </div>

                        {/* Delete */}
                        <div className="col-span-2 md:col-span-1 flex justify-end pt-1">
                            <button
                                type="button"
                                onClick={() => removeItem(i)}
                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                );
            }) : (
                <div className="text-center py-6 text-gray-500 text-sm">
                    No items added yet. Click "Add Item" below.
                </div>
            )}

            {/* Add button */}
            <div className="pt-2">
                <Button type="button" variant="secondary" size="sm" onClick={addItem}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Item
                </Button>
            </div>
        </div>
    );
}