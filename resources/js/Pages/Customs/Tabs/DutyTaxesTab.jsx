import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Scale } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import DutyTaxModal from '../Partials/DutyTaxModal';
import { formatNumber } from '@/Utils/date';


export default function DutyTaxesTab({ customsCase, currencies = [], hsCodes = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const dutyTaxes = customsCase.duty_taxes ?? customsCase.dutyTaxes ?? [];
    const totalTax = dutyTaxes.reduce((sum, d) => sum + Number(d.base_tax_amount || 0), 0);

    const handleDelete = (id) => {
        if (confirm('Delete this duty/tax?')) {
            router.delete(route('customs.cases.duty-taxes.destroy', [customsCase.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold">Duty & Taxes ({dutyTaxes.length})</h3>
                    <p className="text-sm text-gray-500">Total: <span className="font-bold text-emerald-600">{formatNumber(totalTax, 2)}</span></p>
                </div>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Duty/Tax
                </Button>
            </div>

            {dutyTaxes.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">Type</th>
                                <th className="table-th">Item</th>
                                <th className="table-th">HS Code</th>
                                <th className="table-th text-right">Taxable</th>
                                <th className="table-th text-right">Rate</th>
                                <th className="table-th text-right">Amount</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {dutyTaxes.map((d) => (
                                <tr key={d.id}>
                                    <td className="table-td font-medium text-sm capitalize">{d.tax_type?.replace(/_/g, ' ')}</td>
                                    <td className="table-td text-sm">#{d.customs_item?.item_sequence || '—'}</td>
                                    <td className="table-td font-mono text-xs">{d.hs_code || '—'}</td>
                                    <td className="table-td text-right text-sm">{formatNumber(d.taxable_value, 2)}</td>
                                    <td className="table-td text-right text-sm">{d.rate_type === 'percentage' ? `${d.tax_rate}%` : formatNumber(d.tax_rate, 2)}</td>
                                    <td className="table-td text-right font-medium">{d.currency?.code} {formatNumber(d.tax_amount, 2)}</td>
                                    <td className="table-td text-right">
                                        <button onClick={() => handleDelete(d.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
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
                    <Scale className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No duties/taxes recorded</p>
                </div>
            )}

           
            <DutyTaxModal 
                isOpen={modalOpen} 
                onClose={() => setModalOpen(false)} 
                customsCase={customsCase} 
                currencies={currencies} 
                hsCodes={hsCodes} 
            />
        </div>
    );
}