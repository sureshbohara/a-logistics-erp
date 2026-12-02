import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, FileText, Download } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import DocumentModal from '../Partials/DocumentModal';
import { formatDisplayDate } from '@/utils/date';

const VERIFICATION_STYLES = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    verified: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    expired: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
};

export default function DocumentsTab({ customsCase }) {
    const [modalOpen, setModalOpen] = useState(false);
    const documents = customsCase.customs_documents ?? customsCase.customsDocuments ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this document?')) {
            router.delete(route('customs.cases.documents.destroy', [customsCase.id, id]), { preserveScroll: true });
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
                            <div className="flex justify-between items-start gap-2">
                                <div className="flex items-start gap-2 min-w-0 flex-1">
                                    <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex-shrink-0">
                                        <FileText className="w-5 h-5 text-emerald-600" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-medium text-sm capitalize truncate">
                                            {doc.document_type?.replace(/_/g, ' ')}
                                        </p>
                                        {doc.document_number && (
                                            <p className="text-xs text-gray-500 font-mono truncate">#{doc.document_number}</p>
                                        )}
                                        <span className={`inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded font-semibold capitalize ${VERIFICATION_STYLES[doc.verification_status] || VERIFICATION_STYLES.pending}`}>
                                            {doc.verification_status}
                                        </span>
                                        {doc.issue_date && (
                                            <p className="text-[10px] text-gray-400 mt-1">
                                                Issued: {formatDisplayDate(doc.issue_date)}
                                            </p>
                                        )}
                                        {doc.expiry_date && (
                                            <p className="text-[10px] text-gray-400">
                                                Expires: {formatDisplayDate(doc.expiry_date)}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-1 flex-shrink-0">
                                    {doc.file_key && (
                                        <a href={`/storage/${doc.file_key}`} target="_blank" rel="noopener noreferrer"
                                            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                            title="View Document">
                                            <Download className="w-3.5 h-3.5" />
                                        </a>
                                    )}
                                    <button onClick={() => handleDelete(doc.id)}
                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                        title="Delete Document">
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
                    <p className="text-xs mt-1">Click "Upload" to add Invoice, BL, COO or other documents.</p>
                </div>
            )}

            <DocumentModal isOpen={modalOpen} onClose={() => setModalOpen(false)} customsCase={customsCase} />
        </div>
    );
}