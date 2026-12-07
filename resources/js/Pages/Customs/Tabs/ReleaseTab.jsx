import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { CheckCircle, Save, Info, FileText, X, Upload, Eye } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

export default function ReleaseTab({ customsCase, canBeReleased = false }) {
    const release = customsCase.release;

    const [formData, setFormData] = useState({
        release_number: release?.release_number ?? '',
        release_date: release?.release_date ? String(release.release_date).slice(0, 10) : new Date().toISOString().split('T')[0],
        received_by: release?.received_by ?? '',
        received_by_contact: release?.received_by_contact ?? '',
        received_by_id_type: release?.received_by_id_type ?? '',
        received_by_id_number: release?.received_by_id_number ?? '',
        remarks: release?.remarks ?? '',
        release_document: null,
        signature_file: null,
    });

    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (release) {
            setFormData({
                release_number: release.release_number ?? '',
                release_date: release.release_date ? String(release.release_date).slice(0, 10) : new Date().toISOString().split('T')[0],
                received_by: release.received_by ?? '',
                received_by_contact: release.received_by_contact ?? '',
                received_by_id_type: release.received_by_id_type ?? '',
                received_by_id_number: release.received_by_id_number ?? '',
                remarks: release.remarks ?? '',
                release_document: null,
                signature_file: null,
            });
        }
    }, [release]);

    const handleFileChange = (fieldName, e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFormData(prev => ({ ...prev, [fieldName]: file }));
        setErrors(prev => ({ ...prev, [fieldName]: null }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = new FormData();
        payload.append('release_number', formData.release_number || '');
        payload.append('release_date', formData.release_date);
        payload.append('received_by', formData.received_by || '');
        payload.append('received_by_contact', formData.received_by_contact || '');
        payload.append('received_by_id_type', formData.received_by_id_type || '');
        payload.append('received_by_id_number', formData.received_by_id_number || '');
        payload.append('remarks', formData.remarks || '');

        if (formData.release_document) payload.append('release_document', formData.release_document);
        if (formData.signature_file) payload.append('signature_file', formData.signature_file);

        const url = route('customs.cases.release.store', customsCase.id);

        setProcessing(true);

        router.post(url, payload, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setErrors({});
                setProcessing(false);
            },
            onError: (err) => {
                setErrors(err);
                setProcessing(false);
            },
            onFinish: () => setProcessing(false),
        });
    };

  
    const hasPaidPayment = (customsCase.payments ?? []).some(
        p => p.payment_status === 'paid'
    );

    const allowedToRelease =
        canBeReleased ||
        hasPaidPayment ||
        ['cleared', 'duty_paid', 'released'].includes(customsCase.status);

    if (!release && !allowedToRelease) {
        return (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Customs must be cleared or duty paid before release.</p>
                <p className="text-xs mt-1">
                    Current status: <strong className="capitalize">{customsCase.status?.replace(/_/g, ' ')}</strong>
                </p>
                <p className="text-xs mt-2 text-amber-600 dark:text-amber-400">
                    💡 Record a payment with status <strong>"Paid"</strong> first — status will auto-update to <strong>"Duty Paid"</strong>.
                </p>
            </div>
        );
    }

    const FileUploadBox = ({ label, fieldName, existingFileKey, accept = '.pdf,.jpg,.jpeg,.png' }) => (
        <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">{label}</label>

            {existingFileKey && !formData[fieldName] && (
                <div className="mb-2 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                            <span className="text-xs text-gray-700 dark:text-gray-300 truncate">Current file uploaded</span>
                        </div>
                        <a
                            href={`/storage/${existingFileKey}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800"
                        >
                            <Eye className="w-3.5 h-3.5" /> View
                        </a>
                    </div>
                </div>
            )}

            <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-3 text-center hover:border-blue-400 transition-colors bg-gray-50 dark:bg-slate-800/50">
                {formData[fieldName] ? (
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                            <div className="text-left min-w-0">
                                <p className="text-xs font-medium truncate text-gray-900 dark:text-white">
                                    {formData[fieldName].name}
                                </p>
                                <p className="text-[10px] text-gray-500">
                                    {(formData[fieldName].size / 1024).toFixed(1)} KB
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, [fieldName]: null }))}
                            className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded flex-shrink-0"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <label className="cursor-pointer block py-1">
                        <Upload className="w-6 h-6 mx-auto mb-1 text-gray-400" />
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                            {existingFileKey ? 'Click to replace file' : 'Click to upload file'}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-0.5">PDF, JPG, PNG (Max 5MB)</p>
                        <input
                            type="file"
                            className="hidden"
                            accept={accept}
                            onChange={(e) => handleFileChange(fieldName, e)}
                        />
                    </label>
                )}
            </div>
            {errors[fieldName] && <p className="text-xs text-red-500 mt-1">{errors[fieldName]}</p>}
        </div>
    );

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600" /> Goods Release
                {release && (
                    <span className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                        Already Released
                    </span>
                )}
            </h3>

            <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                <Info className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-700 dark:text-emerald-300">
                    <p className="font-semibold">Goods Release Information:</p>
                    <p>Record the details of the person receiving the goods and release documentation. This will automatically update case status to "Released".</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Release Number"
                        name="release_number"
                        value={formData.release_number}
                        onChange={(v) => setFormData({ ...formData, release_number: v })}
                        error={errors.release_number}
                        placeholder="e.g., REL-2026-001"
                    />
                    <FormInput
                        label="Release Date"
                        name="release_date"
                        type="date"
                        value={formData.release_date}
                        onChange={(v) => setFormData({ ...formData, release_date: v })}
                        error={errors.release_date}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Received By"
                        name="received_by"
                        value={formData.received_by}
                        onChange={(v) => setFormData({ ...formData, received_by: v })}
                        error={errors.received_by}
                        placeholder="e.g., Ram Shrestha"
                    />
                    <FormInput
                        label="Received By Contact"
                        name="received_by_contact"
                        value={formData.received_by_contact}
                        onChange={(v) => setFormData({ ...formData, received_by_contact: v })}
                        error={errors.received_by_contact}
                        placeholder="e.g., +977-98XXXXXXXX"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="ID Type"
                        name="received_by_id_type"
                        value={formData.received_by_id_type}
                        onChange={(v) => setFormData({ ...formData, received_by_id_type: v })}
                        error={errors.received_by_id_type}
                        placeholder="e.g., Citizenship, Passport"
                    />
                    <FormInput
                        label="ID Number"
                        name="received_by_id_number"
                        value={formData.received_by_id_number}
                        onChange={(v) => setFormData({ ...formData, received_by_id_number: v })}
                        error={errors.received_by_id_number}
                        placeholder="e.g., 12-01-78-12345"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FileUploadBox
                        label="Release Document (Optional)"
                        fieldName="release_document"
                        existingFileKey={release?.release_document_key}
                    />
                    <FileUploadBox
                        label="Signature File (Optional)"
                        fieldName="signature_file"
                        existingFileKey={release?.signature_file_key}
                    />
                </div>

                <FormInput
                    label="Remarks"
                    name="remarks"
                    type="textarea"
                    rows={3}
                    value={formData.remarks}
                    onChange={(v) => setFormData({ ...formData, remarks: v })}
                    error={errors.remarks}
                    placeholder="Any special instructions..."
                />

                <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="submit" variant="primary" disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Processing...' : (release ? 'Update Release' : 'Create Release')}
                    </Button>
                </div>
            </form>
        </div>
    );
}