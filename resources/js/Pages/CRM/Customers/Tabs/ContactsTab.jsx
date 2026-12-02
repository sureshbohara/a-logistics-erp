import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, Mail, Phone, UserCheck } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import ContactModal from '../Partials/ContactModal';

export default function ContactsTab({ customer }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const contacts = customer.contacts ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this contact?')) {
            router.delete(route('crm.customers.contacts.destroy', [customer.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Contacts ({contacts.length})</h3>
                <Button size="sm" onClick={() => { setEditing(null); setModalOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Contact
                </Button>
            </div>

            {contacts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {contacts.map((contact) => (
                        <div key={contact.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700 hover:border-emerald-300 transition-colors">
                            <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-semibold">
                                        {contact.contact_name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="font-medium text-gray-900 dark:text-white">{contact.contact_name}</p>
                                            {contact.is_primary && (
                                                <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-semibold">PRIMARY</span>
                                            )}
                                        </div>
                                        {contact.designation && <p className="text-xs text-gray-500">{contact.designation}</p>}
                                        <div className="mt-1 space-y-0.5">
                                            {contact.email && <p className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1"><Mail className="w-3 h-3" /> {contact.email}</p>}
                                            {contact.phone && <p className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1"><Phone className="w-3 h-3" /> {contact.phone}</p>}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => { setEditing(contact); setModalOpen(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded">
                                        <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button onClick={() => handleDelete(contact.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm font-medium">No contacts added yet</p>
                    <p className="text-xs mt-1">Add your first contact for this customer.</p>
                </div>
            )}

            <ContactModal
                isOpen={modalOpen}
                onClose={() => { setModalOpen(false); setEditing(null); }}
                customer={customer}
                contact={editing}
            />
        </div>
    );
}