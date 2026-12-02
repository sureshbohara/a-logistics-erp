import { Package, AlertTriangle, History } from 'lucide-react';
import { formatNumber } from '@/Utils/date';

export default function InventoryTable({ items, onHistory }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th text-left">Item Name</th>
                            <th className="table-th text-left">Warehouse</th>
                            <th className="table-th text-left">Category</th>
                            <th className="table-th text-right">Unit</th>
                            <th className="table-th text-right">Current Stock</th>
                            <th className="table-th text-right">Min. Stock</th>
                            <th className="table-th text-center">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {items.length > 0 ? items.map((item) => {
                            const isLowStock = parseFloat(item.current_stock) <= parseFloat(item.minimum_stock);
                            return (
                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                        <Package className="w-4 h-4 text-emerald-600" /> 
                                        {item.item_name}
                                    </td>
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                        {item.warehouse?.name || '—'}
                                    </td>
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                        {item.category || '—'}
                                    </td>
                                    <td className="table-td text-right text-sm text-gray-600 dark:text-gray-300">
                                        {item.unit}
                                    </td>
                                    <td className={`table-td text-right font-bold ${isLowStock ? 'text-red-600' : 'text-emerald-600'}`}>
                                        {formatNumber(item.current_stock, 2)}
                                    </td>
                                    <td className="table-td text-right text-sm text-gray-500">
                                        {formatNumber(item.minimum_stock, 2)}
                                    </td>
                                    <td className="table-td text-center">
                                        {isLowStock ? (
                                            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-red-100 text-red-700 font-medium">
                                                <AlertTriangle className="w-3 h-3" /> Low
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-medium">
                                                <Package className="w-3 h-3" /> OK
                                            </span>
                                        )}
                                    </td>
                                    <td className="table-td text-right">
                                        <button 
                                            onClick={() => onHistory(item)} 
                                            className="p-1.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded border border-purple-200 dark:border-purple-800"
                                            title="View Transaction History"
                                        >
                                            <History className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan="8" className="px-4 py-12 text-center text-gray-500">
                                    <Package className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p>No inventory items found.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}