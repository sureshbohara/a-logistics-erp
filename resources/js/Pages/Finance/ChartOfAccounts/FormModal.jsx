import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, FolderTree } from 'lucide-react';
import { ACCOUNT_TYPES, ACCOUNT_GROUPS, DEBIT_CREDIT } from '@/constants/options';

export default function ChartOfAccountFormModal({ isOpen, onClose, editing, parents = [] }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({
        parent_id: '', account_code: '', account_name: '',
        account_type: 'asset', account_group: '',
        is_group: false, is_bank_account: false, is_active: true,
        opening_balance: 0, opening_balance_type: 'debit',
        description: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                parent_id: editing.parent_id ?? '',
                account_code: editing.account_code ?? '',
                account_name: editing.account_name ?? '',
                account_type: editing.account_type ?? 'asset',
                account_group: editing.account_group ?? '',
                is_group: editing.is_group ?? false,
                is_bank_account: editing.is_bank_account ?? false,
                is_active: editing.is_active ?? true,
                opening_balance: editing.opening_balance ?? 0,
                opening_balance_type: editing.opening_balance_type ?? 'debit',
                description: editing.description ?? '',
            });
        } else {
            setFormData({
                parent_id: '', account_code: '', account_name: '',
                account_type: 'asset', account_group: '',
                is_group: false, is_bank_account: false, is_active: true,
                opening_balance: 0, opening_balance_type: 'debit',
                description: '',
            });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('finance.chart-of-accounts.update', editing.id)
            : route('finance.chart-of-accounts.store');
        const method = isEdit ? 'put' : 'post';

        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Account' : 'Add Account'} size="xl">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <FolderTree className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                        Chart of Accounts — hierarchical structure. Use "Is Group" for parent accounts.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Account Code" name="account_code" value={formData.account_code} onChange={(v) => setFormData({ ...formData, account_code: v.toUpperCase() })} error={errors.account_code} required placeholder="e.g., 1001" />
                    <FormInput label="Account Name" name="account_name" value={formData.account_name} onChange={(v) => setFormData({ ...formData, account_name: v })} error={errors.account_name} required placeholder="e.g., Cash" />
                    <FormInput label="Account Type" name="account_type" type="select" value={formData.account_type} onChange={(v) => setFormData({ ...formData, account_type: v })} error={errors.account_type} options={ACCOUNT_TYPES} required />
                    <FormInput label="Account Group" name="account_group" type="select" value={formData.account_group} onChange={(v) => setFormData({ ...formData, account_group: v })} error={errors.account_group} options={ACCOUNT_GROUPS} />
                    <FormInput label="Parent Account" name="parent_id" type="select" value={formData.parent_id} onChange={(v) => setFormData({ ...formData, parent_id: v })} error={errors.parent_id} options={parents.map(p => ({ value: p.id, label: `${p.account_code} - ${p.account_name}` }))} />
                    <FormInput label="Opening Balance Type" name="opening_balance_type" type="select" value={formData.opening_balance_type} onChange={(v) => setFormData({ ...formData, opening_balance_type: v })} error={errors.opening_balance_type} options={DEBIT_CREDIT} required />
                </div>

              

           
                

                <FormInput label="Opening Balance" name="opening_balance" type="number" value={formData.opening_balance} onChange={(v) => setFormData({ ...formData, opening_balance: v })} error={errors.opening_balance} />

                <div className="flex flex-wrap gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={formData.is_group} onChange={(e) => setFormData({ ...formData, is_group: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                        <span className="text-sm">Is Group (has sub-accounts)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={formData.is_bank_account} onChange={(e) => setFormData({ ...formData, is_bank_account: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                        <span className="text-sm">Is Bank Account</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                        <span className="text-sm">Active</span>
                    </label>
                </div>

                <FormInput label="Description" name="description" type="text"  value={formData.description} onChange={(v) => setFormData({ ...formData, description: v })} error={errors.description} />

                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}</Button>
                </div>
            </form>
        </Modal>
    );
}