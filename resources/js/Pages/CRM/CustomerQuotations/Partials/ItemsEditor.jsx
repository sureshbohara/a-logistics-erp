import React from 'react';
import { Plus, Trash2, Package } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function ItemsEditor({
    items = [],
    onChange,
    errors = {},
    chargeCodes = [],
    taxRates = [],
}) {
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
        const charge = chargeCodes.find(
            (c) => String(c.value ?? c.id) === String(chargeCodeId)
        );

        const updated = [...items];
        updated[index] = {
            ...updated[index],
            charge_code_id: chargeCodeId,
            item_name: charge?.label ?? charge?.charge_name ?? updated[index].item_name,
            unit_price: charge?.price ?? charge?.default_price ?? updated[index].unit_price,
        };
        onChange(updated);
    };

 
    const handleTaxChange = (index, taxId) => {
        const tax = taxRates.find(
            (t) => String(t.value ?? t.id) === String(taxId)
        );

        const updated = [...items];
        updated[index] = {
            ...updated[index],
            tax_id: taxId,
            tax_rate: tax?.rate ?? 0,
        };
        onChange(updated);
    };

    return (
        <div className="space-y-3">
            {items.length > 0 ? (
                <div className="space-y-3">
                    {items.map((item, i) => {
                        const qty = Number(item.quantity) || 0;
                        const price = Number(item.unit_price) || 0;
                        const disc = Number(item.discount) || 0;
                        const taxRate = Number(item.tax_rate) || 0;

                        const line = qty * price;
                        const taxAmount = ((line - disc) * taxRate) / 100;
                        const total = line - disc + taxAmount;

                        return (
                            <div
                                key={i}
                                className="relative rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-4 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                            >
                                {/* Header */}
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                                            {i + 1}
                                        </span>
                                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                            Item #{i + 1}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeItem(i)}
                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                        title="Remove item"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Row 1: Charge Code + Item Name */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Charge Code
                                        </label>
                                        <select
                                            value={item.charge_code_id}
                                            onChange={(e) => handleChargeCodeChange(i, e.target.value)}
                                            className="w-full form-input text-sm"
                                        >
                                            <option value="">— Select charge —</option>
                                            {chargeCodes.map((c) => (
                                                <option
                                                    key={c.value ?? c.id}
                                                    value={c.value ?? c.id}
                                                >
                                                    {c.label ?? `${c.charge_code} - ${c.charge_name}`}
                                                </option>
                                            ))}
                                        </select>
                                        {chargeCodes.length === 0 && (
                                            <p className="text-xs text-amber-600 mt-1">
                                                No charge codes available. Please add charge codes first.
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Item Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g., Air Freight Charges"
                                            value={item.item_name}
                                            onChange={(e) => updateItem(i, 'item_name', e.target.value)}
                                            className="w-full form-input text-sm"
                                            required
                                        />
                                        {errors[`items.${i}.item_name`] && (
                                            <p className="text-xs text-red-500 mt-1">
                                                {errors[`items.${i}.item_name`]}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Row 2: Description */}
                                <div className="mb-3">
                                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                        Description
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Optional description..."
                                        value={item.description}
                                        onChange={(e) => updateItem(i, 'description', e.target.value)}
                                        className="w-full form-input text-sm"
                                    />
                                </div>

                                {/* Row 3: Qty, Unit, Price, Discount, Tax */}
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Quantity
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={item.quantity}
                                            onChange={(e) => updateItem(i, 'quantity', e.target.value)}
                                            className="w-full form-input text-sm text-right"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Unit
                                        </label>
                                        <input
                                            type="text"
                                            value={item.unit}
                                            onChange={(e) => updateItem(i, 'unit', e.target.value)}
                                            className="w-full form-input text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Unit Price
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={item.unit_price}
                                            onChange={(e) => updateItem(i, 'unit_price', e.target.value)}
                                            className="w-full form-input text-sm text-right"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Discount
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={item.discount}
                                            onChange={(e) => updateItem(i, 'discount', e.target.value)}
                                            className="w-full form-input text-sm text-right"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Tax
                                        </label>
                                        <select
                                            value={item.tax_id}
                                            onChange={(e) => handleTaxChange(i, e.target.value)}
                                            className="w-full form-input text-sm"
                                        >
                                            <option value="">— None —</option>
                                            {taxRates.map((t) => (
                                                <option
                                                    key={t.value ?? t.id}
                                                    value={t.value ?? t.id}
                                                >
                                                    {t.label ?? `${t.tax_name} (${t.rate}%)`}
                                                </option>
                                            ))}
                                        </select>
                                        {taxRates.length === 0 && (
                                            <p className="text-xs text-amber-600 mt-1">
                                                No tax rates available.
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Footer: Line total */}
                                <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-slate-700">
                                    <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400">
                                        <span>
                                            Line:{' '}
                                            <strong className="text-gray-700 dark:text-gray-300">
                                                {line.toFixed(2)}
                                            </strong>
                                        </span>
                                        {disc > 0 && (
                                            <span>
                                                Disc:{' '}
                                                <strong className="text-red-600">-{disc.toFixed(2)}</strong>
                                            </span>
                                        )}
                                        {taxAmount > 0 && (
                                            <span>
                                                Tax:{' '}
                                                <strong className="text-amber-600">{taxAmount.toFixed(2)}</strong>
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                            Total
                                        </p>
                                        <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                            {total.toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center py-10 rounded-xl border-2 border-dashed border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/40">
                    <Package className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-50" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                        No items added yet
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Click "Add Item" below to start adding line items.
                    </p>
                </div>
            )}

            <div className="pt-1">
                <Button type="button" variant="secondary" size="sm" onClick={addItem}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Item
                </Button>
            </div>
        </div>
    );
}