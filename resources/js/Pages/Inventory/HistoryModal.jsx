import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, RefreshCw, User as UserIcon } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import { formatNumber, formatDisplayDate } from '@/utils/date';
import axios from 'axios';

export default function InventoryHistoryModal({ isOpen, onClose, item }) {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && item) {
            setLoading(true);
            axios.get(route('inventory.items.transactions', item.id))
                .then(res => setTransactions(res.data))
                .catch(err => console.error("Error fetching history:", err))
                .finally(() => setLoading(false));
        }
    }, [isOpen, item]);

    const getTypeIcon = (type) => {
        if (type === 'in') return <ArrowUpRight className="w-4 h-4 text-emerald-600" />;
        if (type === 'out') return <ArrowDownRight className="w-4 h-4 text-red-600" />;
        return <RefreshCw className="w-4 h-4 text-blue-600" />;
    };

    const getTypeColor = (type) => {
        if (type === 'in') return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20';
        if (type === 'out') return 'text-red-600 bg-red-50 dark:bg-red-900/20';
        return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Stock History: ${item?.item_name}`} size="xl">
            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-8 text-gray-500 flex flex-col items-center gap-2">
                        <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
                        <p>Loading history...</p>
                    </div>
                ) : transactions.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th text-left">Date</th>
                                    <th className="table-th text-left">Type</th>
                                    <th className="table-th text-right">Qty</th>
                                    <th className="table-th text-left">Reference</th>
                                    <th className="table-th text-left">User</th>
                                    <th className="table-th text-left">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {transactions.map((t) => (
                                    <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">{formatDisplayDate(t.transaction_date)}</td>
                                        <td className="table-td">
                                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium capitalize ${getTypeColor(t.transaction_type)}`}>
                                                {getTypeIcon(t.transaction_type)}
                                                {t.transaction_type}
                                            </span>
                                        </td>
                                        <td className={`table-td text-right font-semibold ${t.transaction_type === 'out' ? 'text-red-600' : 'text-emerald-600'}`}>
                                            {t.transaction_type === 'out' ? '-' : '+'}{formatNumber(t.quantity, 2)}
                                        </td>
                                        <td className="table-td text-xs font-mono">
                                            {t.reference_type ? `${t.reference_type} #${String(t.reference_id).substring(0, 8)}...` : 'Manual'}
                                        </td>
                                        
                                  
                                        <td className="table-td text-xs flex items-center gap-1.5">
                                            <UserIcon className="w-3 h-3 text-gray-400" />
                                            {t.created_by_name || 'System'}
                                        </td>
                                        
                                        <td className="table-td text-xs text-gray-500">{t.remarks || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-8 text-gray-500">
                        <p>No transaction history found for this item.</p>
                    </div>
                )}
            </div>
        </Modal>
    );
}