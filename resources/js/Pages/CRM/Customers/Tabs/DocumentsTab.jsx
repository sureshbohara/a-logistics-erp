import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, FileText, Download } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import DocumentModal from '../Partials/DocumentModal';

export default function DocumentsTab({ customer }) {
    const [modalOpen, setModalOpen] = useState(false);
    const documents = customer.customer_documents ?? customer.customerDocuments ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this document?')) {
            router.delete(route('crm.customers.documents.destroy', [customer.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Documents ({documents.length})</h3>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Upload Document
                </Button>
            </div>

            {documents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {documents.map((doc) => (
                        <div key={doc.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                            <div className="flex justify-between items-start">
                                <div className="flex items-start gap-2">
                                    <FileText className="w-8 h-8 text-emerald-600" />
                                    <div>
                                        <p className="font-medium text-sm text-gray-900 dark:text-white">{doc.document_type}</p>
                                        {doc.document_number && <p className="text-xs text-gray-500 font-mono">{doc.document_number}</p>}
                                        {doc.expiry_date && <p className="text-xs text-gray-500">Expires: {new Date(doc.expiry_date).toLocaleDateString()}</p>}
                                    </div>
                                </div>
                                <button onClick={() => handleDelete(doc.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No documents uploaded</p>
                </div>
            )}

            <DocumentModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                customer={customer}
            />
        </div>
    );
}