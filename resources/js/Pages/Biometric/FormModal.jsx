import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Fingerprint } from 'lucide-react';

export default function BiometricFormModal({ isOpen, onClose, editing, onSuccess, branches = [] }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({
        device_name: '',
        serial_number: '',
        ip_address: '',
        port: 80,
        device_type: 'zkteco',
        branch_id: '',
        comm_key: '',
        is_active: true
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                device_name: editing.device_name,
                serial_number: editing.serial_number,
                ip_address: editing.ip_address,
                port: editing.port,
                device_type: editing.device_type,
                branch_id: editing.branch_id || '',
                comm_key: editing.comm_key || '',
                is_active: editing.is_active
            });
        } else {
            setFormData({
                device_name: '',
                serial_number: '',
                ip_address: '',
                port: 80,
                device_type: 'zkteco',
                branch_id: '',
                comm_key: '',
                is_active: true
            });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('biometric.update', editing.id) : route('biometric.store');
        router[isEdit ? 'put' : 'post'](url, formData, { 
            preserveScroll: true, 
            onSuccess: () => onSuccess(), 
            onError: (err) => setErrors(err) 
        });
    };

    const branchOptions = branches.map(b => ({ value: b.value, label: b.label }));

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Biometric Device' : 'Add Biometric Device'} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg mb-2">
                    <Fingerprint className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <p className="text-sm text-indigo-700 dark:text-indigo-300">Configure device connection settings for ADMS push.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Device Name" 
                        name="device_name" 
                        value={formData.device_name} 
                        onChange={(v) => setFormData({ ...formData, device_name: v })} 
                        error={errors.device_name} 
                        required 
                        placeholder="e.g., Main Gate Scanner" 
                    />
                    <FormInput 
                        label="Device Type" 
                        name="device_type" 
                        type="select" 
                        value={formData.device_type} 
                        onChange={(v) => setFormData({ ...formData, device_type: v })} 
                        error={errors.device_type} 
                        options={[
                            { value: 'zkteco', label: 'ZKTeco' },
                            { value: 'hikvision', label: 'Hikvision' }
                        ]} 
                    />
                </div>

                <FormInput 
                    label="Serial Number (SN)" 
                    name="serial_number" 
                    value={formData.serial_number} 
                    onChange={(v) => setFormData({ ...formData, serial_number: v })} 
                    error={errors.serial_number} 
                    required 
                    placeholder="e.g., K4T123456789" 
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                        <FormInput 
                            label="IP Address" 
                            name="ip_address" 
                            value={formData.ip_address} 
                            onChange={(v) => setFormData({ ...formData, ip_address: v })} 
                            error={errors.ip_address} 
                            required 
                            placeholder="e.g., 192.168.1.100" 
                        />
                    </div>
                    <FormInput 
                        label="Port" 
                        name="port" 
                        type="number" 
                        value={formData.port} 
                        onChange={(v) => setFormData({ ...formData, port: Number(v) })} 
                        error={errors.port} 
                        required 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Branch" 
                        name="branch_id" 
                        type="select" 
                        value={formData.branch_id} 
                        onChange={(v) => setFormData({ ...formData, branch_id: v })} 
                        error={errors.branch_id} 
                        options={[{ value: '', label: 'All Branches' }, ...branchOptions]} 
                    />
                    <FormInput 
                        label="Communication Key" 
                        name="comm_key" 
                        value={formData.comm_key} 
                        onChange={(v) => setFormData({ ...formData, comm_key: v })} 
                        error={errors.comm_key} 
                        placeholder="Optional" 
                    />
                </div>

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                    <input 
                        type="checkbox" 
                        checked={formData.is_active} 
                        onChange={e => setFormData({ ...formData, is_active: e.target.checked })} 
                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" 
                    />
                </label>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}