import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Warehouse } from 'lucide-react';

export default function WarehouseFormModal({
    isOpen,
    onClose,
    editing,
    onSuccess,
    managers = [],
}) {
    const isEdit = !!editing;

    const [formData, setFormData] = useState({
        name: '',
        location: '',
        manager_id: '',
        is_active: true,
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                name: editing.name || '',
                location: editing.location || '',
                manager_id: editing.manager_id || '',
                is_active: editing.is_active ?? true,
            });
        } else {
            setFormData({
                name: '',
                location: '',
                manager_id: '',
                is_active: true,
            });
        }

        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const url = isEdit
            ? route('inventory.warehouses.update', editing.id)
            : route('inventory.warehouses.store');

        router[isEdit ? 'put' : 'post'](url, formData, {
            preserveScroll: true,
            onSuccess: () => onSuccess(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? 'Edit Warehouse' : 'Add Warehouse'}
            size="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg mb-2">
                    <Warehouse className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">
                        Define storage locations for your inventory.
                    </p>
                </div>

                <FormInput
                    label="Warehouse Name"
                    name="name"
                    value={formData.name}
                    onChange={(v) => setFormData({ ...formData, name: v })}
                    error={errors.name}
                    required
                    placeholder="e.g., Main Store"
                />

                <FormInput
                    label="Location / Address"
                    name="location"
                    value={formData.location}
                    onChange={(v) => setFormData({ ...formData, location: v })}
                    error={errors.location}
                    placeholder="e.g., Kathmandu Head Office"
                />

                <FormInput
                    label="Manager"
                    name="manager_id"
                    type="select"
                    value={formData.manager_id}
                    onChange={(v) =>
                        setFormData({ ...formData, manager_id: v })
                    }
                    error={errors.manager_id}
                    options={[
                        { value: '', label: '— Select Manager —' },
                        ...managers,
                    ]}
                />

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Active
                        </span>
                        <p className="text-xs text-gray-500">
                            Warehouse is operational
                        </p>
                    </div>

                    <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                is_active: e.target.checked,
                            })
                        }
                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                </label>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>

                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" />
                        {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}