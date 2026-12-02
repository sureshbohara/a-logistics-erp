import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Package } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import ItemModal from '../Partials/ItemModal';
import { formatNumber } from '@/Utils/date';

export default function ItemsTab({ customsCase, currencies = [], hsCodes = [], countries = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const items = customsCase.items ?? [];
    const totalValue = items.reduce((sum, i) => sum + Number(i.total_value || 0), 0);

    const handleDelete = (id) => {
        if (confirm('Delete this item?')) {
            router.delete(route('customs.cases.items.destroy', [customsCase.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold">Items ({items.length})</h3>
                    <p className="text-sm text-gray-500">Total value: <span className="font-bold text-emerald-600">{formatNumber(totalValue, 2)}</span></p>
                </div>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Item
                </Button>
            </div>

            {items.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">#</th>
                                <th className="table-th">Description</th>
                                <th className="table-th">HS Code</th>
                                <th className="table-th text-right">Qty</th>
                                <th className="table-th text-right">Unit Value</th>
                                <th className="table-th text-right">Total</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {items.map((item) => (
                                <tr key={item.id}>
                                    <td className="table-td text-sm">{item.item_sequence}</td>
                                    <td className="table-td text-sm">{item.item_description}</td>
                                    <td className="table-td font-mono text-xs">{item.hs_code}</td>
                                    <td className="table-td text-right text-sm">{item.quantity} {item.unit}</td>
                                    <td className="table-td text-right text-sm">{formatNumber(item.unit_value, 2)}</td>
                                    <td className="table-td text-right font-medium">{formatNumber(item.total_value, 2)}</td>
                                    <td className="table-td text-right">
                                        <button onClick={() => handleDelete(item.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No items yet</p>
                </div>
            )}

            <ItemModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                customsCase={customsCase}
                currencies={currencies}
                hsCodes={hsCodes}
                countries={countries}
            />
        </div>
    );
}