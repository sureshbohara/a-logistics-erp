import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import AddressModal from '../Partials/AddressModal';

const TYPE_LABELS = { billing: 'Billing', shipping: 'Shipping', pickup: 'Pickup', delivery: 'Delivery' };

export default function AddressesTab({ customer, countries = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const addresses = customer.addresses ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this address?')) {
            router.delete(
                route('crm.customers.addresses.destroy', { customer: customer.id, address: id }),
                { preserveScroll: true }
            );
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Addresses ({addresses.length})</h3>
                <Button size="sm" onClick={() => { setEditing(null); setModalOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Address
                </Button>
            </div>

            {addresses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                        <div key={addr.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs font-semibold bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded">
                                            {TYPE_LABELS[addr.address_type] || addr.address_type}
                                        </span>
                                        {addr.is_default && (
                                            <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-semibold">
                                                DEFAULT
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-900 dark:text-white">{addr.address_line1}</p>
                                    {addr.address_line2 && <p className="text-sm text-gray-600">{addr.address_line2}</p>}
                                    <p className="text-sm text-gray-600">{addr.city}{addr.province && `, ${addr.province}`}</p>
                                    {addr.country && <p className="text-xs text-gray-500">{addr.country.country_name}</p>}
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => { setEditing(addr); setModalOpen(true); }}
                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded">
                                        <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button onClick={() => handleDelete(addr.id)}
                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <MapPin className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No addresses added yet</p>
                </div>
            )}

            <AddressModal
                isOpen={modalOpen}
                onClose={() => { setModalOpen(false); setEditing(null); }}
                customer={customer}
                address={editing}
                countries={countries}  
            />
        </div>
    );
}