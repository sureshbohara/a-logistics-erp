import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, FileText, Download } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import DocumentModal from '../Partials/DocumentModal';
import { formatDisplayDate } from '@/Utils/date';

export default function DocumentsTab({ shipment }) {
    const [modalOpen, setModalOpen] = useState(false);
    const documents = shipment.shipment_documents ?? shipment.shipmentDocuments ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this document?')) {
            router.delete(
                route('shipment.documents.destroy', [shipment.id, id]),
                { preserveScroll: true }
            );
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Documents ({documents.length})</h3>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Upload
                </Button>
            </div>

            {documents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {documents.map((doc) => (
                        <div key={doc.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700 hover:shadow-md transition-shadow bg-white dark:bg-slate-800">
                            <div className="flex justify-between items-start">
                                <div className="flex items-start gap-2 min-w-0 flex-1">
                                    <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex-shrink-0">
                                        <FileText className="w-5 h-5 text-emerald-600" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-medium text-sm truncate" title={doc.document_name}>
                                            {doc.document_name}
                                        </p>
                                        <p className="text-xs text-gray-500 capitalize">
                                            {doc.document_type?.replace(/_/g, ' ')}
                                        </p>
                                        {doc.document_number && (
                                            <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                                                #{doc.document_number}
                                            </p>
                                        )}
                                        <p className="text-xs text-gray-400 mt-1">
                                            {doc.file_size ? `${(doc.file_size / 1024).toFixed(2)} KB` : ''}
                                        </p>
                                        {doc.issue_date && (
                                            <p className="text-[10px] text-gray-400 mt-0.5">
                                                Issued: {formatDisplayDate(doc.issue_date)}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-1 flex-shrink-0">
                                    <a
                                        href={`/storage/${doc.file_key}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                        title="View Document"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                    </a>
                                    <button
                                        onClick={() => handleDelete(doc.id)}
                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                        title="Delete Document"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No documents uploaded</p>
                    <p className="text-xs mt-1">Click "Upload" to add BL, Invoice, or other documents.</p>
                </div>
            )}

            <DocumentModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                shipment={shipment}
            />
        </div>
    );
}