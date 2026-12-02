import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const inputClass = `
    w-full h-8 px-2 text-xs rounded-md
    border border-gray-300 dark:border-slate-600
    bg-white dark:bg-slate-800
    text-gray-900 dark:text-white
    focus:ring-1 focus:ring-blue-500 focus:border-blue-500
    outline-none
`;

const labelClass = `
    block mb-1 text-[11px] font-medium
    text-gray-500 dark:text-gray-400
`;

const emptyItem = () => ({
    inventory_item_id: '',
    charge_code_id: '',
    item_name: '',
    description: '',
    quantity: 1,
    unit: 'job',
    unit_price: 0,
    discount: 0,
    tax_id: '',
    tax_rate: 0,
});

export default function LineItemsEditor({
    items = [],
    onChange,
    errors = {},
    inventoryItems = [],
    taxRates = [],
}) {
    const updateItem = (index, field, value) => {
        const updated = [...items];

        updated[index] = {
            ...updated[index],
            [field]: value,
        };

        onChange(updated);
    };

    const addItem = () => {
        onChange([...items, emptyItem()]);
    };

    const removeItem = (index) => {
        onChange(items.filter((_, i) => i !== index));
    };

    const handleInventoryChange = (index, inventoryItemId) => {
        const selectedItem = inventoryItems.find(
            item => String(item.id) === String(inventoryItemId)
        );

        const updated = [...items];

        updated[index] = {
            ...updated[index],
            inventory_item_id: inventoryItemId,
            item_name: selectedItem?.item_name ?? '',
            unit: selectedItem?.unit ?? 'job',
            unit_price: selectedItem?.cost_price ?? 0,
        };

        onChange(updated);
    };

    const handleTaxChange = (index, taxId) => {
        const selectedTax = taxRates.find(
            tax => String(tax.id) === String(taxId)
        );

        const updated = [...items];

        updated[index] = {
            ...updated[index],
            tax_id: taxId,
            tax_rate: selectedTax?.rate ?? 0,
        };

        onChange(updated);
    };

    const getLineTotal = (item) => {
        const quantity = Number(item.quantity) || 0;
        const price = Number(item.unit_price) || 0;
        const discount = Number(item.discount) || 0;
        const taxRate = Number(item.tax_rate) || 0;

        const taxableAmount = Math.max(
            0,
            (quantity * price) - discount
        );

        const taxAmount = taxableAmount * taxRate / 100;

        return taxableAmount + taxAmount;
    };

    return (
        <div className="space-y-3">

            {items.length === 0 && (
                <div className="py-8 text-center text-sm text-gray-500 border border-dashed rounded-lg dark:border-slate-700">
                    No items added. Click Add Item to begin.
                </div>
            )}

            {items.map((item, index) => (
                <div
                    key={item.id ?? index}
                    className="p-3 space-y-3 rounded-lg border border-gray-200 bg-gray-50 dark:bg-slate-900/40 dark:border-slate-700"
                >
                    {/* ROW 1 */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2">

                        <div className="md:col-span-4">
                            <label className={labelClass}>
                                Inventory Item
                            </label>

                            <select
                                value={item.inventory_item_id ?? ''}
                                onChange={e =>
                                    handleInventoryChange(index, e.target.value)
                                }
                                className={inputClass}
                            >
                                <option value="">Select Item</option>

                                {inventoryItems.map(inventoryItem => (
                                    <option
                                        key={inventoryItem.id}
                                        value={inventoryItem.id}
                                    >
                                        {inventoryItem.item_code
                                            ? `${inventoryItem.item_code} - `
                                            : ''}
                                        {inventoryItem.item_name}
                                    </option>
                                ))}
                            </select>

                            {errors[`items.${index}.inventory_item_id`] && (
                                <p className="mt-1 text-[10px] text-red-500">
                                    {errors[`items.${index}.inventory_item_id`]}
                                </p>
                            )}
                        </div>

                        <div className="md:col-span-3">
                            <label className={labelClass}>
                                Item Name *
                            </label>

                            <input
                                type="text"
                                value={item.item_name ?? ''}
                                onChange={e =>
                                    updateItem(index, 'item_name', e.target.value)
                                }
                                placeholder="Item name"
                                className={inputClass}
                                required
                            />

                            {errors[`items.${index}.item_name`] && (
                                <p className="mt-1 text-[10px] text-red-500">
                                    {errors[`items.${index}.item_name`]}
                                </p>
                            )}
                        </div>

                        <div className="md:col-span-5">
                            <label className={labelClass}>
                                Description
                            </label>

                            <input
                                type="text"
                                value={item.description ?? ''}
                                onChange={e =>
                                    updateItem(index, 'description', e.target.value)
                                }
                                placeholder="Description"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    {/* ROW 2 */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-12 gap-2 items-end">

                        <div className="md:col-span-1">
                            <label className={labelClass}>Qty</label>

                            <input
                                type="number"
                                min="0.001"
                                step="0.001"
                                value={item.quantity ?? 1}
                                onChange={e =>
                                    updateItem(index, 'quantity', e.target.value)
                                }
                                className={inputClass}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className={labelClass}>Unit</label>

                            <input
                                type="text"
                                value={item.unit ?? ''}
                                onChange={e =>
                                    updateItem(index, 'unit', e.target.value)
                                }
                                placeholder="Unit"
                                className={inputClass}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className={labelClass}>Unit Price</label>

                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.unit_price ?? 0}
                                onChange={e =>
                                    updateItem(index, 'unit_price', e.target.value)
                                }
                                className={inputClass}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className={labelClass}>Discount</label>

                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.discount ?? 0}
                                onChange={e =>
                                    updateItem(index, 'discount', e.target.value)
                                }
                                className={inputClass}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className={labelClass}>Tax</label>

                            <select
                                value={item.tax_id ?? ''}
                                onChange={e =>
                                    handleTaxChange(index, e.target.value)
                                }
                                className={inputClass}
                            >
                                <option value="">No Tax</option>

                                {taxRates.map(tax => (
                                    <option key={tax.id} value={tax.id}>
                                        {tax.tax_name} ({tax.rate}%)
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className={labelClass}>Line Total</label>

                            <div className="h-8 flex items-center justify-end px-2 text-xs font-semibold rounded-md bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-600 dark:text-white">
                                {getLineTotal(item).toFixed(2)}
                            </div>
                        </div>

                        <div className="md:col-span-1 flex justify-end">
                            <button
                                type="button"
                                onClick={() => removeItem(index)}
                                title="Remove item"
                                className="h-8 w-8 flex items-center justify-center rounded-md text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            ))}

            <div className="flex justify-start pt-1">
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={addItem}
                >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Item
                </Button>
            </div>
        </div>
    );
}