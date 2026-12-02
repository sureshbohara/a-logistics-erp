import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Boxes, Package } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import PackageModal from '../Partials/PackageModal';
import { formatNumber } from '@/utils/date';

export default function PackagesTab({ shipment, hsCodes = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const packages = shipment.packages ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this package?')) {
            router.delete(route('shipment.packages.destroy', [shipment.id, id]), { preserveScroll: true });
        }
    };


    const totalWeight = packages.reduce((sum, p) => sum + (parseFloat(p.weight) || 0), 0);
    const totalVolume = packages.reduce((sum, p) => sum + (parseFloat(p.volume_cbm) || 0), 0);
    const totalQuantity = packages.reduce((sum, p) => sum + (parseInt(p.quantity) || 0), 0);

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Packages ({packages.length})</h3>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Package
                </Button>
            </div>

         
            {packages.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                        <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">Total Quantity</p>
                        <p className="text-xl font-bold text-blue-700 dark:text-blue-300">{totalQuantity}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Total Weight</p>
                        <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">{formatNumber(totalWeight, 2)} kg</p>
                    </div>
                    <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
                        <p className="text-xs text-purple-600 dark:text-purple-400 font-semibold">Total Volume</p>
                        <p className="text-xl font-bold text-purple-700 dark:text-purple-300">{formatNumber(totalVolume, 3)} CBM</p>
                    </div>
                </div>
            )}

            {packages.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {packages.map((p) => (
                        <div key={p.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700 hover:shadow-sm transition-shadow">
                            <div className="flex justify-between items-start gap-3">
                                <div className="flex items-start gap-3 min-w-0 flex-1">
                                    <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex-shrink-0">
                                        <Package className="w-4 h-4 text-purple-600" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="font-medium text-sm capitalize text-gray-900 dark:text-white">
                                                {p.package_type}
                                            </p>
                                            <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                                ×{p.quantity}
                                            </span>
                                        </div>

                                        {p.package_mark && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                Mark: <span className="font-mono font-semibold">{p.package_mark}</span>
                                            </p>
                                        )}

                                        <div className="flex flex-wrap gap-2 mt-2 text-xs text-gray-500">
                                            <span className="font-semibold">
                                                {formatNumber(p.weight, 2)} kg
                                            </span>
                                            {p.volume_cbm && (
                                                <>
                                                    <span>•</span>
                                                    <span>{formatNumber(p.volume_cbm, 3)} CBM</span>
                                                </>
                                            )}
                                        </div>

                                        {p.length && p.width && p.height && (
                                            <p className="text-xs text-gray-400 mt-1">
                                                {p.length} × {p.width} × {p.height} cm
                                            </p>
                                        )}

                                        {p.container && (
                                            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 flex items-center gap-1">
                                                <Boxes className="w-3 h-3" />
                                                {p.container.container_number}
                                            </p>
                                        )}

                                        {p.hs_code && (
                                            <p className="text-xs text-gray-400 mt-1">
                                                HS: <span className="font-mono">{p.hs_code}</span>
                                            </p>
                                        )}

                                        {p.description && (
                                            <p className="text-xs text-gray-400 italic mt-1 line-clamp-2">
                                                "{p.description}"
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleDelete(p.id)}
                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 flex-shrink-0"
                                    title="Delete package"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Boxes className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No packages added yet</p>
                    <p className="text-xs mt-1">Click "Add Package" to add cargo packages.</p>
                </div>
            )}

       
            <PackageModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                shipment={shipment}
                hsCodes={hsCodes}
            />
        </div>
    );
}