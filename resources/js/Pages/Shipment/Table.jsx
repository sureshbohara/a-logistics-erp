import { Link } from '@inertiajs/react';
import { Eye, Pencil, Trash2, Ship, Plane, Truck, Package, User, ArrowRight } from 'lucide-react';
import { formatDisplayDate } from '../../Utils/date.js';
import { SHIPMENT_STATUS_OPTIONS } from '@/constants/options';

const STATUS_STYLES = {
    draft:         'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    booked:        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    in_transit:    'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    arrived:       'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    customs_hold:  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    delivered:     'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    cancelled:     'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const MODE_ICONS = { air: Plane, sea: Ship, land: Truck, multimodal: Package };

export default function ShipmentsTable({ shipments, onDelete, onStatus }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Shipment #</th>
                            <th className="table-th">Customer</th>
                            <th className="table-th">Route</th>
                            <th className="table-th">Mode</th>
                            <th className="table-th">Status</th>
                            <th className="table-th">ETD / ETA</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {shipments.length > 0 ? shipments.map((s) => {
                            const ModeIcon = MODE_ICONS[s.shipment_mode] || Ship;
                            return (
                                <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            <ModeIcon className="w-4 h-4 text-blue-600 flex-shrink-0" />
                                            <div>
                                                <p className="font-medium text-sm text-gray-900 dark:text-white font-mono">{s.shipment_number}</p>
                                                <p className="text-xs text-gray-500">{s.job?.job_number || 'No Job'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            <User className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                {s.customer?.company_name || s.customer?.contact_person || '—'}
                                            </p>
                                        </div>
                                    </td>
                                    
                                    <td className="table-td">
                                        <div className="flex flex-col gap-1 text-xs text-gray-700 dark:text-gray-300">
                                            <div className="flex items-center gap-1.5">
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {s.origin_location?.location_code || s.origin_location_name || '—'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5 pl-4">
                                                <ArrowRight className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {s.destination_location?.location_code || s.destination_location_name || '—'}
                                                </span>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="table-td">
                                        <span className="text-sm capitalize font-medium">{s.shipment_mode?.replace('_', ' ')}</span>
                                    </td>
                                    
                               
                                    <td className="table-td">
                                        <select
                                            value={s.status || 'draft'}
                                            onChange={(e) => onStatus(s.id, e.target.value)}
                                            className={`text-xs font-medium px-3 py-1.5 rounded-lg border-0 cursor-pointer focus:ring-2 focus:ring-blue-500 capitalize ${
                                                STATUS_STYLES[s.status] || STATUS_STYLES.draft
                                            }`}
                                        >
                                            {SHIPMENT_STATUS_OPTIONS.map((status) => (
                                                <option
                                                    key={status.value}
                                                    value={status.value}
                                                >
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                    </td>

                                    <td className="table-td text-xs text-gray-600 dark:text-gray-300 space-y-1">
                                        {s.estimated_departure && (
                                            <p className="flex items-center gap-1">
                                                <span className="font-semibold">ETD:</span> {formatDisplayDate(s.estimated_departure)}
                                            </p>
                                        )}
                                        {s.estimated_arrival && (
                                            <p className="flex items-center gap-1">
                                                <span className="font-semibold">ETA:</span> {formatDisplayDate(s.estimated_arrival)}
                                            </p>
                                        )}
                                        {!s.estimated_departure && !s.estimated_arrival && <span>—</span>}
                                    </td>

                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link href={route('shipment.show', s.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800" title="View">
                                                <Eye className="w-3.5 h-3.5" />
                                            </Link>
                                            <Link href={route('shipment.edit', s.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800" title="Edit">
                                                <Pencil className="w-3.5 h-3.5" />
                                            </Link>
                                            <button onClick={() => onDelete(s.id, s.shipment_number)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800" title="Delete">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan="7" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                    <Ship className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm font-medium">No shipments found</p>
                                    <p className="text-xs mt-1">Create your first shipment to get started.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}