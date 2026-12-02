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
    { value: 'insurance', label: 'Insurance Certificate' },
    { value: 'other', label: 'Other' },
];

export default function DocumentModal({ isOpen, onClose, shipment }) {
    const [formData, setFormData] = useState({
        document_type: '',
        document_number: '',
        document_name: '',
        file: null,
        issue_date: '',
        expiry_date: '',
    });

    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData({
                document_type: '',
                document_number: '',
                document_name: '',
                file: null,
                issue_date: '',
                expiry_date: '',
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
        setErrors(prev => ({ ...prev, file: null }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.file) {
            setErrors(prev => ({ ...prev, file: 'Please select a document.' }));
            return;
        }

        const payload = new FormData();
        payload.append('document_type', formData.document_type);
        payload.append('document_number', formData.document_number);
        payload.append('document_name', formData.document_name);
        payload.append('file', formData.file);
        if (formData.issue_date) payload.append('issue_date', formData.issue_date);
        if (formData.expiry_date) payload.append('expiry_date', formData.expiry_date);

        setProcessing(true);

        router.post(
            route('shipment.documents.store', shipment.id),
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
                onFinish: () => setProcessing(false),
            }
        );
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Upload Document" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Document Type"
                        name="document_type"
                        type="select"
                        value={formData.document_type}
                        onChange={(v) => setFormData(prev => ({ ...prev, document_type: v }))}
                        error={errors.document_type}
                        options={DOC_TYPES}
                        required
                    />
                    <FormInput
                        label="Document Number"
                        name="document_number"
                        value={formData.document_number}
                        onChange={(v) => setFormData(prev => ({ ...prev, document_number: v }))}
                        error={errors.document_number}
                        placeholder="e.g., INV-2026-001"
                    />
                </div>

                <FormInput
                    label="Document Name"
                    name="document_name"
                    value={formData.document_name}
                    onChange={(v) => setFormData(prev => ({ ...prev, document_name: v }))}
                    error={errors.document_name}
                    required
                    placeholder="e.g., Commercial Invoice"
                />

      
                <div>
                    <label className="block text-sm font-medium mb-2">Select Document *</label>
                    <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-5 text-center hover:border-blue-400 transition-colors">
                        {formData.file ? (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <FileText className="w-8 h-8 text-emerald-600" />
                                    <div className="text-left">
                                        <p className="text-sm font-medium truncate max-w-[200px]">
                                            {formData.file.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {(formData.file.size / 1024).toFixed(2)} KB
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, file: null }))}
                                    className="text-red-500 hover:bg-red-50 p-1 rounded"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <label className="cursor-pointer block">
                                <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                <p className="text-sm text-gray-600 dark:text-gray-300">Click to select document</p>
                                <p className="text-xs text-gray-400 mt-1">PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (Max 10MB)</p>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                                    onChange={handleFileChange}
                                />
                            </label>
                        )}
                    </div>
                    {errors.file && <p className="text-xs text-red-500 mt-1">{errors.file}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Issue Date"
                        name="issue_date"
                        type="date"
                        value={formData.issue_date}
                        onChange={(v) => setFormData(prev => ({ ...prev, issue_date: v }))}
                        error={errors.issue_date}
                    />
                    <FormInput
                        label="Expiry Date"
                        name="expiry_date"
                        type="date"
                        value={formData.expiry_date}
                        onChange={(v) => setFormData(prev => ({ ...prev, expiry_date: v }))}
                        error={errors.expiry_date}
                    />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary" disabled={processing}>
                        <Upload className="w-4 h-4 mr-1.5" />
                        {processing ? 'Uploading...' : 'Upload'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}