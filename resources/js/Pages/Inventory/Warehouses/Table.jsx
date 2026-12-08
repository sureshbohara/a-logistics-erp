import React from 'react';
import { Pencil, Trash2, Warehouse, MapPin, User, Eye } from 'lucide-react';
import { Link } from '@inertiajs/react';

export default function WarehousesTable({
    warehouses,
    onDelete,
    onEdit,
    onStatus,
}) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th text-left">Name</th>
                            <th className="table-th text-left">Location</th>
                            <th className="table-th text-left">Manager</th>
                            <th className="table-th text-center">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {warehouses.length > 0 ? (
                            warehouses.map((warehouse) => (
                                <tr
                                    key={warehouse.id}
                                    className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors"
                                >
                                    <td className="table-td font-medium text-gray-900 dark:text-white">
                                        <div className="flex items-center gap-2">
                                            <Warehouse className="w-4 h-4 text-emerald-600" />
                                            {warehouse.name}
                                        </div>
                                    </td>

                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                        <div className="flex items-center gap-1">
                                            <MapPin className="w-3.5 h-3.5" />
                                            {warehouse.location || '—'}
                                        </div>
                                    </td>

                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                        <div className="flex items-center gap-1">
                                            <User className="w-3.5 h-3.5" />
                                            {warehouse.manager?.username || '—'}
                                        </div>
                                    </td>

                                    <td className="table-td text-center">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onStatus(
                                                    warehouse.id,
                                                    warehouse.is_active
                                                )
                                            }
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                                warehouse.is_active
                                                    ? 'bg-emerald-600'
                                                    : 'bg-gray-300 dark:bg-gray-600'
                                            }`}
                                            aria-label="Toggle warehouse status"
                                        >
                                            <span
                                                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                                    warehouse.is_active
                                                        ? 'translate-x-6'
                                                        : 'translate-x-1'
                                                }`}
                                            />
                                        </button>
                                    </td>

                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={route(
                                                    'inventory.warehouses.show',
                                                    warehouse.id
                                                )}
                                                className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800"
                                                title="View Details"
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() => onEdit(warehouse)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                                title="Edit"
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onDelete(
                                                        warehouse.id,
                                                        warehouse.name
                                                    )
                                                }
                                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan="5"
                                    className="px-4 py-8 text-center text-gray-500"
                                >
                                    No warehouses found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}