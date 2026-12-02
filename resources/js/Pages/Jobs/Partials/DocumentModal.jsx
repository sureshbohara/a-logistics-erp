
import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Upload, FileText, X } from 'lucide-react';

const DOC_TYPES = [
    { value: 'invoice', label: 'Invoice' },
    { value: 'bl', label: 'Bill of Lading' },
    { value: 'awb', label: 'Airway Bill' },
    { value: 'packing_list', label: 'Packing List' },
    { value: 'customs_decl', label: 'Customs Declaration' },
    { value: 'coo', label: 'Certificate of Origin' },
    { value: 'other', label: 'Other' },
];

export default function DocumentModal({ isOpen, onClose, job }) {
    const [formData, setFormData] = useState({
        document_type: '',
        document_name: '',
        file: null,
        version: 1,
    });

    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData({
                document_type: '',
                document_name: '',
                file: null,
                version: 1,
            });
            setErrors({});
        }
    }, [isOpen]);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setFormData(prev => ({
            ...prev,
            file,
            document_name: prev.document_name || file.name,
        }));

        setErrors(prev => ({
            ...prev,
            file: null,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.file) {
            setErrors(prev => ({
                ...prev,
                file: 'Please select a document.',
            }));
            return;
        }

        const payload = new FormData();

        payload.append('document_type', formData.document_type);
        payload.append('document_name', formData.document_name);
        payload.append('file', formData.file);
        payload.append('version', formData.version);

        setProcessing(true);

        router.post(
            route('jobs.documents.store', job.id),
            payload,
            {
                forceFormData: true,
                preserveScroll: true,

                onSuccess: () => {
                    setProcessing(false);
                    onClose();
                },

                onError: (err) => {
                    setErrors(err);
                    setProcessing(false);
                },

                onFinish: () => {
                    setProcessing(false);
                },
            }
        );
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Upload Document"
            size="md"
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-4"
            >
                <FormInput
                    label="Document Type"
                    name="document_type"
                    type="select"
                    value={formData.document_type}
                    onChange={(v) =>
                        setFormData(prev => ({
                            ...prev,
                            document_type: v,
                        }))
                    }
                    error={errors.document_type}
                    options={DOC_TYPES}
                    required
                />

                <FormInput
                    label="Document Name"
                    name="document_name"
                    value={formData.document_name}
                    onChange={(v) =>
                        setFormData(prev => ({
                            ...prev,
                            document_name: v,
                        }))
                    }
                    error={errors.document_name}
                    required
                />

                {/* File Upload */}

                <div>
                    <label className="block text-sm font-medium mb-2">
                        Select Document *
                    </label>

                    <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-5 text-center">
                        {formData.file ? (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <FileText className="w-8 h-8 text-emerald-600" />

                                    <div className="text-left">
                                        <p className="text-sm font-medium">
                                            {formData.file.name}
                                        </p>

                                        <p className="text-xs text-gray-500">
                                            {(formData.file.size / 1024).toFixed(2)} KB
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setFormData(prev => ({
                                            ...prev,
                                            file: null,
                                        }))
                                    }
                                    className="text-red-500"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <label className="cursor-pointer">
                                <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />

                                <p className="text-sm text-gray-600">
                                    Click to select document
                                </p>

                                <p className="text-xs text-gray-400 mt-1">
                                    PDF, DOC, DOCX, XLS, XLSX, JPG, PNG
                                </p>

                                <input
                                    type="file"
                                    className="hidden"
                                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                                    onChange={handleFileChange}
                                />
                            </label>
                        )}
                    </div>

                    {errors.file && (
                        <p className="text-xs text-red-500 mt-1">
                            {errors.file}
                        </p>
                    )}
                </div>

                {/* Actions */}

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="primary"
                        disabled={processing}
                    >
                        <Upload className="w-4 h-4 mr-1.5" />

                        {processing ? 'Uploading...' : 'Upload'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
