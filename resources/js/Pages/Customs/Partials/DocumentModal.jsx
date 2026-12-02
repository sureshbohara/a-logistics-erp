import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Upload, FileText, X } from 'lucide-react';
import { DOCUMENT_VERIFICATION_STATUS } from '@/constants/options';

const DOC_TYPES = [
    { value: 'invoice', label: 'Commercial Invoice' },
    { value: 'packing_list', label: 'Packing List' },
    { value: 'bl', label: 'Bill of Lading' },
    { value: 'awb', label: 'Airway Bill' },
    { value: 'coo', label: 'Certificate of Origin' },
    { value: 'import_license', label: 'Import License' },
    { value: 'other', label: 'Other' },
];

export default function DocumentModal({ isOpen, onClose, customsCase }) {
    const [formData, setFormData] = useState({
        document_type: '',
        document_number: '',
        file: null,
        issue_date: '',
        expiry_date: '',
        verification_status: 'pending',
        remarks: '',
    });
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData({
                document_type: '',
                document_number: '',
                file: null,
                issue_date: '',
                expiry_date: '',
                verification_status: 'pending',
                remarks: '',
            });
            setErrors({});
            setProcessing(false);
        }
    }, [isOpen]);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setFormData(prev => ({
            ...prev,
            file,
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
        payload.append('file', formData.file);
        if (formData.issue_date) payload.append('issue_date', formData.issue_date);
        if (formData.expiry_date) payload.append('expiry_date', formData.expiry_date);
        payload.append('verification_status', formData.verification_status);
        if (formData.remarks) payload.append('remarks', formData.remarks);

        setProcessing(true);

        router.post(
            route('customs.cases.documents.store', customsCase.id),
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
                    <FormInput label="Document Type" name="document_type" type="select" value={formData.document_type} onChange={(v) => setFormData({ ...formData, document_type: v })} error={errors.document_type} options={DOC_TYPES} required />
                    <FormInput label="Document Number" name="document_number" value={formData.document_number} onChange={(v) => setFormData({ ...formData, document_number: v })} error={errors.document_number} placeholder="e.g., INV-2026-001" />
                </div>

        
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
                    <FormInput label="Issue Date" name="issue_date" type="date" value={formData.issue_date} onChange={(v) => setFormData({ ...formData, issue_date: v })} error={errors.issue_date} />
                    <FormInput label="Expiry Date" name="expiry_date" type="date" value={formData.expiry_date} onChange={(v) => setFormData({ ...formData, expiry_date: v })} error={errors.expiry_date} />
                </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Verification Status" name="verification_status" type="select" value={formData.verification_status} onChange={(v) => setFormData({ ...formData, verification_status: v })} error={errors.verification_status} options={DOCUMENT_VERIFICATION_STATUS} required />
                <FormInput label="Remarks" name="remarks" type="text"  value={formData.remarks} onChange={(v) => setFormData({ ...formData, remarks: v })} error={errors.remarks} />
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