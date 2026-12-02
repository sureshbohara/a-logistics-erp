
import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, FileText, Download } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import DocumentModal from '../Partials/DocumentModal';

export default function DocumentsTab({ job }) {
    const [modalOpen, setModalOpen] = useState(false);

    const documents = job.job_documents ?? job.job_documents ?? job.jobDocuments ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this document?')) {
            router.delete(
                route('jobs.documents.destroy', [job.id, id]),
                { preserveScroll: true }
            );
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">
                    Documents ({documents.length})
                </h3>

                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" />
                    Upload
                </Button>
            </div>

            {documents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {documents.map((doc) => (
                        <div
                            key={doc.id}
                            className="p-4 rounded-lg border border-gray-200 dark:border-slate-700"
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex items-start gap-2 min-w-0">
                                    <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                        <FileText className="w-5 h-5 text-emerald-600" />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="font-medium text-sm truncate">
                                            {doc.document_name}
                                        </p>

                                        <p className="text-xs text-gray-500">
                                            {doc.document_type}
                                        </p>

                                        {doc.version > 1 && (
                                            <p className="text-[10px] text-gray-400">
                                                v{doc.version}
                                            </p>
                                        )}

                                        <p className="text-xs text-gray-400 mt-1">
                                            {doc.file_size
                                                ? `${(doc.file_size / 1024).toFixed(2)} KB`
                                                : ''}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-1">
                                    <a
                                        href={`/storage/${doc.file_key}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                                        title="View Document"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                    </a>

                                    <button
                                        onClick={() => handleDelete(doc.id)}
                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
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
                <div className="text-center py-12 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No documents uploaded</p>
                </div>
            )}

            <DocumentModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                job={job}
            />
        </div>
    );
}
