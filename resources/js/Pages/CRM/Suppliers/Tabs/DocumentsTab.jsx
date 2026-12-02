import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, FileText, Calendar } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import DocumentModal from '../Partials/DocumentModal';

export default function DocumentsTab({ supplier }) {
    const [modalOpen, setModalOpen] = useState(false);

    // ⚡ relation might be `supplierDocuments` after rename (or `documents` if kept)
    const documents = supplier.supplier_documents ?? supplier.supplierDocuments ?? supplier.documents ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this document?')) {
            router.delete(route('crm.suppliers.documents.destroy', [supplier.id, id]), { preserveScroll: true });
        }
    };

    const isExpired = (date) => date && new Date(date) < new Date();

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
                    {documents.map((doc) => {
                        const expired = isExpired(doc.expiry_date);
                        return (
                            <div key={doc.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700 hover:border-emerald-300 transition-colors">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                        <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex-shrink-0">
                                            <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-medium text-sm text-gray-900 dark:text-white truncate">{doc.document_type}</p>
                                            {doc.document_number && <p className="text-xs text-gray-500 font-mono truncate">{doc.document_number}</p>}
                                            {doc.expiry_date && (
                                                <p className={`text-xs mt-1 flex items-center gap-1 ${expired ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-500'}`}>
                                                    <Calendar className="w-3 h-3" />
                                                    {expired ? 'Expired: ' : 'Expires: '}
                                                    {new Date(doc.expiry_date).toLocaleDateString()}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <button onClick={() => handleDelete(doc.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded flex-shrink-0">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm font-medium">No documents uploaded</p>
                </div>
            )}

            <DocumentModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                supplier={supplier}
            />
        </div>
    );
}