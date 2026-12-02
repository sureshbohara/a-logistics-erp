import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Fuel, Download } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import FuelModal from '../Partials/FuelModal';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

export default function FuelExpensesTab({ trip, currencies = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    

    const fuelRecords = trip.fuel_records ?? []; 
    
    const totalFuelCost = fuelRecords.reduce((sum, f) => sum + Number(f.total_amount || 0), 0);

    const handleDelete = (id) => {
        if (confirm('Delete this fuel record?')) {
            router.delete(route('transport.trips.fuel-records.destroy', [trip.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold">Fuel Records ({fuelRecords.length})</h3>
                    <p className="text-sm text-gray-500">Total Fuel Cost: <span className="font-bold text-emerald-600">{formatNumber(totalFuelCost, 2)}</span></p>
                </div>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Fuel Record
                </Button>
            </div>

            {fuelRecords.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">Date</th>
                                <th className="table-th">Fuel Type</th>
                                <th className="table-th text-right">Qty (L)</th>
                                <th className="table-th text-right">Price/L</th>
                                <th className="table-th text-right">Total Amount</th>
                                <th className="table-th">Odometer</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {fuelRecords.map((f) => (
                                <tr key={f.id}>
                                    <td className="table-td text-sm">{formatDisplayDate(f.fuel_date)}</td>
                                    <td className="table-td text-sm font-medium capitalize">{f.fuel_type}</td>
                                    <td className="table-td text-right text-sm">{formatNumber(f.quantity_liters, 2)}</td>
                                    <td className="table-td text-right text-sm">{formatNumber(f.price_per_liter, 2)}</td>
                                    <td className="table-td text-right font-medium">{f.currency?.code} {formatNumber(f.total_amount, 2)}</td>
                                    <td className="table-td text-sm font-mono">{f.odometer_reading ? formatNumber(f.odometer_reading, 1) : '—'}</td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            {f.receipt_file_key && (
                                                <a href={`/storage/${f.receipt_file_key}`} target="_blank" rel="noopener noreferrer" className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800" title="View Receipt">
                                                    <Download className="w-3.5 h-3.5" />
                                                </a>
                                            )}
                                            <button onClick={() => handleDelete(f.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Fuel className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No fuel records yet</p>
                </div>
            )}

            <FuelModal isOpen={modalOpen} onClose={() => setModalOpen(false)} trip={trip} currencies={currencies} />
        </div>
    );
}