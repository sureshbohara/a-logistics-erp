import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Landmark, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { ACCOUNT_TYPE_OPTIONS } from '@/constants/options';

export default function BankAccountForm({ bankAccount, banks = [], branches = [], currencies = [], accounts = [] }) {
    const isEdit = !!bankAccount;

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: bankAccount?.branch_id ?? '',
        bank_id: bankAccount?.bank_id ?? '',
        account_name: bankAccount?.account_name ?? '',
        account_number: bankAccount?.account_number ?? '',
        account_type: bankAccount?.account_type ?? 'current',
        currency_id: bankAccount?.currency_id ?? '',
        opening_balance: bankAccount?.opening_balance ?? 0,
        chart_of_account_id: bankAccount?.chart_of_account_id ?? '',
        is_default: bankAccount?.is_default ?? false,
        is_active: bankAccount?.is_active ?? true,
        iban: bankAccount?.iban ?? '',
        branch_address: bankAccount?.branch_address ?? '',
        notes: bankAccount?.notes ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('finance.bank-accounts.update', bankAccount.id)
            : route('finance.bank-accounts.store');
        method(url, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Bank Account' : 'New Bank Account'}>
            <Head title={isEdit ? 'Edit Bank Account' : 'New Bank Account'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={isEdit ? 'Edit Account' : 'New Account'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Bank Accounts', href: route('finance.bank-accounts.index') },
                    ]} />
                    <Link href={route('finance.bank-accounts.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <Landmark className="w-5 h-5 text-blue-600" /> Account Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Account Name" name="account_name" value={data.account_name} onChange={v => setData('account_name', v)} error={errors.account_name} required />
                                    <FormInput label="Account Number" name="account_number" value={data.account_number} onChange={v => setData('account_number', v)} error={errors.account_number} required />
                                    <FormInput label="Bank" name="bank_id" type="select" value={data.bank_id} onChange={v => setData('bank_id', v)} error={errors.bank_id} options={banks.map(b => ({ value: b.id, label: b.bank_name }))} required />
                                    <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches.map(b => ({ value: b.id, label: b.branch_name }))} />
                                    <FormInput label="Account Type" name="account_type" type="select" value={data.account_type} onChange={v => setData('account_type', v)} error={errors.account_type} options={ACCOUNT_TYPE_OPTIONS} required />
                                    <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))} required />
                                    <FormInput label="Opening Balance" name="opening_balance" type="number" value={data.opening_balance} onChange={v => setData('opening_balance', v)} error={errors.opening_balance} />
                                    <FormInput label="IBAN" name="iban" value={data.iban} onChange={v => setData('iban', v)} error={errors.iban} />
                                </div>
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Additional Details</h2>
                                <FormInput label="Branch Address" name="branch_address" value={data.branch_address} onChange={v => setData('branch_address', v)} error={errors.branch_address} />
                                <div className="mt-4">
                                    <FormInput label="Notes" name="notes" type="textarea" rows={3} value={data.notes} onChange={v => setData('notes', v)} error={errors.notes} />
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4">Settings</h2>

                                <FormInput label="Chart of Account" name="chart_of_account_id" type="select" value={data.chart_of_account_id} onChange={v => setData('chart_of_account_id', v)} error={errors.chart_of_account_id} options={accounts.map(a => ({ value: a.id, label: `${a.account_code} - ${a.account_name}` }))} />

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={data.is_default} onChange={(e) => setData('is_default', e.target.checked)} className="w-4 h-4 rounded text-emerald-600" />
                                    <span className="text-sm">Set as Default</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="w-4 h-4 rounded text-emerald-600" />
                                    <span className="text-sm">Active</span>
                                </label>

                                <div className="pt-4 border-t">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update' : 'Create'}</>}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}