import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal'; 
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Eye } from 'lucide-react';
import { RESET_PERIOD_OPTIONS } from '@/constants/options';

export default function NumberSequenceFormModal({ isOpen, onClose, editing, onSuccess }) {
    const isEdit = !!editing;
    
    const [formData, setFormData] = useState({
        sequence_type: '',
        prefix: '',
        suffix: '',
        next_number: 1,
        padding: 6,
        reset_period: 'never',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                sequence_type: editing.sequence_type,
                prefix: editing.prefix ?? '',
                suffix: editing.suffix ?? '',
                next_number: editing.next_number,
                padding: editing.padding,
                reset_period: editing.reset_period,
            });
        } else {
            setFormData({
                sequence_type: '',
                prefix: '',
                suffix: '',
                next_number: 1,
                padding: 6,
                reset_period: 'never',
            });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('master.number-sequences.update', editing.id) : route('master.number-sequences.store');
        const method = isEdit ? 'put' : 'post';

        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => {
                onSuccess();
            },
            onError: (err) => {
                setErrors(err);
            },
        });
    };

    const handleClose = () => {
        setFormData({ sequence_type: '', prefix: '', suffix: '', next_number: 1, padding: 6, reset_period: 'never' });
        setErrors({});
        onClose();
    };


    const preview = `${formData.prefix ?? ''}${String(formData.next_number ?? 0).padStart(formData.padding ?? 1, '0')}${formData.suffix ?? ''}`;

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title={isEdit ? 'Edit Sequence' : 'Create Sequence'} size="lg">
            <form onSubmit={handleSubmit} className="space-y-5">
                
        
                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center gap-3">
                    <Eye className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    <div>
                        <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">Generated Document Number</p>
                        <p className="font-mono text-lg font-bold text-emerald-800 dark:text-emerald-200">{preview || '---'}</p>
                    </div>
                </div>

                <FormInput 
                    label="Sequence Type" 
                    name="sequence_type" 
                    value={formData.sequence_type} 
                    onChange={(v) => setFormData({ ...formData, sequence_type: v })} 
                    error={errors.sequence_type} 
                    required 
                    placeholder="e.g., invoice, job, receipt" 
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Prefix" 
                        name="prefix" 
                        value={formData.prefix} 
                        onChange={(v) => setFormData({ ...formData, prefix: v })} 
                        error={errors.prefix} 
                        placeholder="e.g., INV-" 
                    />
                    <FormInput 
                        label="Suffix" 
                        name="suffix" 
                        value={formData.suffix} 
                        onChange={(v) => setFormData({ ...formData, suffix: v })} 
                        error={errors.suffix} 
                        placeholder="e.g., -2026" 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Next Number" 
                        name="next_number" 
                        type="number" 
                        value={formData.next_number} 
                        onChange={(v) => setFormData({ ...formData, next_number: Number(v) })} 
                        error={errors.next_number} 
                        required 
                    />
                    <FormInput 
                        label="Padding (Digits)" 
                        name="padding" 
                        type="number" 
                        value={formData.padding} 
                        onChange={(v) => setFormData({ ...formData, padding: Number(v) })} 
                        error={errors.padding} 
                        required 
                    />
                </div>

                <FormInput 
                    label="Reset Period" 
                    name="reset_period" 
                    type="select" 
                    value={formData.reset_period} 
                    onChange={(v) => setFormData({ ...formData, reset_period: v })} 
                    error={errors.reset_period} 
                    options={RESET_PERIOD_OPTIONS} 
                    required 
                />

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={handleClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}