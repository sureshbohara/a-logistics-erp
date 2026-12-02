import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, FileText, Upload } from 'lucide-react';
import { formatDate } from '@/utils/date';
import { DOCUMENT_TYPES } from '@/constants/options';

export default function EmployeeDocumentFormModal({ isOpen, onClose, editing, onSuccess, employees = [] }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({
        employee_id: '',
        document_type: '',
        document_number: '',
        file: null,
        expiry_date: ''
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                employee_id: editing.employee_id || '',
                document_type: editing.document_type || '',
                document_number: editing.document_number || '',
                file: null,
                expiry_date: editing.expiry_date ? formatDate(editing.expiry_date) : ''
            });
        } else {
            setFormData({ employee_id: '', document_type: '', document_number: '', file: null, expiry_date: '' });
        }
        setErrors({});
    }, [editing, isOpen]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? 'put' : 'post';
        const url = isEdit ? route('organization.employee-documents.update', editing.id) : route('organization.employee-documents.store');
        
        const hasFiles = formData.file instanceof File;
        router[method](url, formData, { 
            preserveScroll: true, 
            forceFormData: hasFiles,
            onSuccess: () => onSuccess(), 
            onError: (err) => setErrors(err) 
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) setFormData({ ...formData, file });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Document' : 'Add Document'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">Upload employee-related documents (Citizenship, License, etc.)</p>
                </div>
                
                <FormInput 
                    label="Employee" 
                    name="employee_id" 
                    type="select" 
                    value={formData.employee_id} 
                    onChange={(v) => setFormData({ ...formData, employee_id: v })} 
                    error={errors.employee_id} 
                    options={employees} 
                    required 
                    placeholder="Select employee" 
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Document Type" 
                        name="document_type" 
                        type="select" 
                        value={formData.document_type} 
                        onChange={(v) => setFormData({ ...formData, document_type: v })} 
                        error={errors.document_type} 
                        options={DOCUMENT_TYPES} 
                        required 
                        placeholder="Select document type" 
                    />
                    <FormInput 
                        label="Document Number" 
                        name="document_number" 
                        value={formData.document_number} 
                        onChange={(v) => setFormData({ ...formData, document_number: v.toUpperCase() })} 
                        error={errors.document_number} 
                        placeholder="e.g., 12-34-56-789" 
                    />
                </div>

                <FormInput 
                    label="Expiry Date (Optional)" 
                    name="expiry_date" 
                    type="date" 
                    value={formData.expiry_date} 
                    onChange={(v) => setFormData({ ...formData, expiry_date: v })} 
                    error={errors.expiry_date} 
                />

                <div>
                    <label className="labelClass">
                        Upload File {isEdit ? '(Optional - Leave empty to keep current)' : <span className="text-red-500">*</span>}
                    </label>
                    <div className="flex items-center gap-3">
                        <input 
                            type="file" 
                            onChange={handleFileChange} 
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            className="inputClass text-sm py-1.5 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 dark:file:bg-emerald-900/30 dark:file:text-emerald-400" 
                        />
                    </div>
                    {isEdit && editing.file_key && (
                        <p className="text-xs text-gray-500 mt-1">
                            Current file: <span className="font-mono">{editing.file_key.split('/').pop()}</span>
                        </p>
                    )}
                    {errors.file && <p className="errorClass">{errors.file}</p>}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Upload'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}