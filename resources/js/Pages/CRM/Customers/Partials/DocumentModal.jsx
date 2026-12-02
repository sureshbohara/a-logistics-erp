import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Upload, FileText } from 'lucide-react';

const DOCUMENT_TYPES = [
    { value: 'pan_card', label: 'PAN Card' },
    { value: 'vat_certificate', label: 'VAT Certificate' },
    { value: 'registration_certificate', label: 'Registration Certificate' },
    { value: 'agreement', label: 'Agreement' },
    { value: 'contract', label: 'Contract' },
    { value: 'other', label: 'Other' },
];

export default function DocumentModal({ isOpen, onClose, customer }) {
    const [formData, setFormData] = useState({
        document_type: '', document_number: '', file_key: '', expiry_date: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({ document_type: '', document_number: '', file_key: '', expiry_date: '' });
            setErrors({});
        }
    }, [isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('crm.customers.documents.store', customer.id), formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    const handleClose = () => {
        setFormData({ document_type: '', document_number: '', file_key: '', expiry_date: '' });
        setErrors({});
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Upload Document" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">
                        Upload document metadata. (File storage integration separate)
                    </p>
                </div>

                <FormInput label="Document Type" name="document_type" type="select" value={formData.document_type} onChange={(v) => setFormData({ ...formData, document_type: v })} error={errors.document_type} options={DOCUMENT_TYPES} required />
                <FormInput label="Document Number" name="document_number" value={formData.document_number} onChange={(v) => setFormData({ ...formData, document_number: v })} error={errors.document_number} placeholder="e.g., PAN-123456" />
                <FormInput label="File Path / Key" name="file_key" value={formData.file_key} onChange={(v) => setFormData({ ...formData, file_key: v })} error={errors.file_key} required placeholder="e.g., uploads/customers/pan.pdf" />
                <FormInput label="Expiry Date" name="expiry_date" type="date" value={formData.expiry_date} onChange={(v) => setFormData({ ...formData, expiry_date: v })} error={errors.expiry_date} />

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={handleClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Upload className="w-4 h-4 mr-1.5" /> Upload
                    </Button>
                </div>
            </form>
        </Modal>
    );
}