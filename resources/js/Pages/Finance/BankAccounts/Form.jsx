import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Landmark, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { ACCOUNT_TYPE_OPTIONS } from '@/constants/options';

export default function BankAccountForm({
    bankAccount,
    banks = [],
    branches = [],
    currencies = [],
    chartOfAccounts = [],
}) {
    const isEdit = !!bankAccount;

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: bankAccount?.branch_id ?? '',
        bank_id: bankAccount?.bank_id ?? '',
        account_name: bankAccount?.account_name ?? '',
        account_number: bankAccount?.account_number ?? '',
        account_type: bankAccount?.account_type ?? 'current',
        currency_id: bankAccount?.currency_id ?? '',
        opening_balance: bankAccount?.opening_balance ?? '',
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
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Bank Account' : 'New Bank Account'}>
            <Head title={isEdit ? 'Edit Bank Account' : 'New Bank Account'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Finance"
                        subTitle={isEdit ? 'Edit Account' : 'New Account'}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Bank Accounts', href: route('finance.bank-accounts.index') },
                        ]}
                    />
                    <Link href={route('finance.bank-accounts.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

               
                        <div className="lg:col-span-8">
                            <div className="card p-6 space-y-6">

                                <div>
                                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                        <Landmark className="w-5 h-5 text-blue-600" />
                                        Account Information
                                    </h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput
                                            label="Account Name"
                                            name="account_name"
                                            value={data.account_name}
                                            onChange={v => setData('account_name', v)}
                                            error={errors.account_name}
                                            placeholder="e.g., Main Operating Account"
                                            required
                                        />
                                        <FormInput
                                            label="Account Number"
                                            name="account_number"
                                            value={data.account_number}
                                            onChange={v => setData('account_number', v)}
                                            error={errors.account_number}
                                            placeholder="e.g., 0123456789012345"
                                            required
                                        />
                                        <FormInput
                                            label="Bank"
                                            name="bank_id"
                                            type="select"
                                            value={data.bank_id}
                                            onChange={v => setData('bank_id', v)}
                                            error={errors.bank_id}
                                            options={banks}
                                            placeholder="Select bank"
                                            required
                                        />
                                        <FormInput
                                            label="Branch"
                                            name="branch_id"
                                            type="select"
                                            value={data.branch_id}
                                            onChange={v => setData('branch_id', v)}
                                            error={errors.branch_id}
                                            options={branches}
                                            placeholder="Select branch"
                                        />
                                        <FormInput
                                            label="Account Type"
                                            name="account_type"
                                            type="select"
                                            value={data.account_type}
                                            onChange={v => setData('account_type', v)}
                                            error={errors.account_type}
                                            options={ACCOUNT_TYPE_OPTIONS}
                                            placeholder="Select account type"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700"></div>

                                <div>
                                    <h2 className="text-lg font-semibold mb-4">Additional Details</h2>
                                    <div className="space-y-4">
                                        <FormInput
                                            label="Branch Address"
                                            name="branch_address"
                                            value={data.branch_address}
                                            onChange={v => setData('branch_address', v)}
                                            error={errors.branch_address}
                                            placeholder="e.g., Putalisadak, Kathmandu, Nepal"
                                        />
                                        <FormInput
                                            label="Notes"
                                            name="notes"
                                            type="textarea"
                                            rows={3}
                                            value={data.notes}
                                            onChange={v => setData('notes', v)}
                                            error={errors.notes}
                                            placeholder="Optional notes about this account..."
                                        />
                                    </div>
                                </div>

                            </div>
                        </div>

                
                        <div className="lg:col-span-4">
                            <div className="card p-6 space-y-4 lg:sticky lg:top-24">
                                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-200 dark:border-slate-700 pb-2">
                                    Balance & Settings
                                </h2>

                                <div>
                                    <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                                        Opening Balance
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={data.opening_balance}
                                        onChange={(e) => setData('opening_balance', e.target.value)}
                                        className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-right"
                                        placeholder="0.00"
                                    />
                                    {errors.opening_balance && (
                                        <p className="text-xs text-red-500 mt-1">{errors.opening_balance}</p>
                                    )}
                                </div>

                                <FormInput
                                    label="IBAN"
                                    name="iban"
                                    value={data.iban}
                                    onChange={v => setData('iban', v)}
                                    error={errors.iban}
                                    placeholder="e.g., NP01 NIBL 0123 4567 8901"
                                />

                                <FormInput
                                    label="Currency"
                                    name="currency_id"
                                    type="select"
                                    value={data.currency_id}
                                    onChange={v => setData('currency_id', v)}
                                    error={errors.currency_id}
                                    options={currencies}
                                    placeholder="Select currency"
                                    required
                                />

                    
                                <FormInput
                                    label="Chart of Account"
                                    name="chart_of_account_id"
                                    type="select"
                                    value={data.chart_of_account_id}
                                    onChange={v => setData('chart_of_account_id', v)}
                                    error={errors.chart_of_account_id}
                                    options={chartOfAccounts}
                                    placeholder="Select chart of account"
                                />

                                <div className="border-t border-gray-200 dark:border-slate-700"></div>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.is_default}
                                        onChange={(e) => setData('is_default', e.target.checked)}
                                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-300">Set as Default Account</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.target.checked)}
                                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
                                </label>

                                <div className="border-t border-gray-200 dark:border-slate-700"></div>

                                <div className="space-y-3 pt-1">
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        isLoading={processing}
                                        className="w-full"
                                    >
                                        {processing ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-4 h-4 mr-2" />
                                                {isEdit ? 'Update' : 'Create'}
                                            </>
                                        )}
                                    </Button>
                                    <Link href={route('finance.bank-accounts.index')}>
                                        <Button variant="secondary" className="w-full">
                                            Cancel
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>

                    </div>
                </form>
            </div>
        </AppLayout>
    );
}