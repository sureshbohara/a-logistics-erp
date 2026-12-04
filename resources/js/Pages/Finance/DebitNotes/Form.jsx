import React, { useMemo } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, ArrowLeft, Loader2, FileText } from 'lucide-react';
import { formatNumber, formatDate } from '@/Utils/date';

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'issued', label: 'Issued' },
    { value: 'cancelled', label: 'Cancelled' },
];

export default function DebitNoteForm({
    debitNote,
    suppliers = [],
    branches = [],
    currencies = [],
    bills = [],
}) {
    const isEdit = !!debitNote;
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: debitNote?.branch_id ?? (branches[0]?.value ?? ''),
        debit_note_number: debitNote?.debit_note_number ?? '',
        supplier_id: debitNote?.supplier_id ?? '',
        bill_id: debitNote?.bill_id ?? '',
        debit_note_date: debitNote?.debit_note_date
            ? formatDate(debitNote.debit_note_date)
            : today,
        currency_id: debitNote?.currency_id ?? (currencies[0]?.value ?? ''),
        exchange_rate: debitNote?.exchange_rate ?? 1,
        subtotal: debitNote?.subtotal ?? 0,
        tax_amount: debitNote?.tax_amount ?? 0,
        total_amount: debitNote?.total_amount ?? 0,
        status: debitNote?.status ?? 'draft',
        reason: debitNote?.reason ?? '',
    });


    const handleAmountChange = (field, value) => {
        const newData = { ...data, [field]: value };
        const subtotal = Number(newData.subtotal) || 0;
        const tax = Number(newData.tax_amount) || 0;
        newData.total_amount = subtotal + tax;
        setData(newData);
    };

    const filteredBills = useMemo(() => {
        const currentBill = isEdit && debitNote?.bill_id
            ? bills.find(b => String(b.id) === String(debitNote.bill_id))
            : null;

        const supplierBills = data.supplier_id 
        ? bills.filter(b => String(b.supplier_id) === String(data.supplier_id)) 
        : [];

        const merged = currentBill
            ? [
                ...supplierBills.filter(b => String(b.id) !== String(currentBill.id)),
                currentBill,
            ]
            : supplierBills;

        return merged;
    }, [data.supplier_id, bills, isEdit, debitNote?.bill_id]);


    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('finance.debit-notes.update', debitNote.id)
            : route('finance.debit-notes.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Debit Note' : 'New Debit Note'}>
            <Head title={isEdit ? 'Edit Debit Note' : 'New Debit Note'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Finance"
                        subTitle={isEdit ? 'Edit Debit Note' : 'New Debit Note'}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Debit Notes', href: route('finance.debit-notes.index') },
                        ]}
                    />
                    <Link href={route('finance.debit-notes.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                  
                        <div className="lg:col-span-8 space-y-6">

                        
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-purple-600" />
                                    Debit Note Details
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput
                                        label="DN Number"
                                        name="debit_note_number"
                                        value={data.debit_note_number}
                                        onChange={v => setData('debit_note_number', v.toUpperCase())}
                                        error={errors.debit_note_number}
                                        placeholder="Auto-generated"
                                    />
                                    <FormInput
                                        label="Supplier"
                                        name="supplier_id"
                                        type="select"
                                        value={data.supplier_id}
                                        onChange={v => setData('supplier_id', v)}
                                        error={errors.supplier_id}
                                        options={suppliers}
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
                                    />
                                    <FormInput
                                        label="DN Date *"
                                        name="debit_note_date"
                                        type="date"
                                        value={data.debit_note_date}
                                        onChange={v => setData('debit_note_date', v)}
                                        error={errors.debit_note_date}
                                        required
                                    />
                                    <FormInput
                                        label="Currency"
                                        name="currency_id"
                                        type="select"
                                        value={data.currency_id}
                                        onChange={v => setData('currency_id', v)}
                                        error={errors.currency_id}
                                        options={currencies}
                                        required
                                    />
                                    <FormInput
                                        label="Linked Bill"
                                        name="bill_id"
                                        type="select"
                                        value={data.bill_id}
                                        onChange={v => setData('bill_id', v)}
                                        error={errors.bill_id}
                                        options={[
                                            { value: '', label: '— None —' },
                                            ...filteredBills.map(b => ({
                                                value: b.id,
                                                label: `${b.bill_number} - ${formatNumber(b.total_amount, 2)} (${b.status})`,
                                            })),
                                        ]}
                                    />

                                    <div className="md:col-span-2">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            💡 Tip: Select a supplier first to see their open bills.
                                            Only received/partial/overdue bills are shown.
                                        </p>
                                    </div>
                                </div>
                            </div>

                   
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-4">Amount Details</h2>
                                <div className="p-4 rounded-lg bg-purple-50/50 dark:bg-slate-800/50 border border-purple-100 dark:border-slate-700">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <FormInput
                                            label="Subtotal"
                                            name="subtotal"
                                            type="number"
                                            step="0.01"
                                            value={data.subtotal}
                                            onChange={v => handleAmountChange('subtotal', v)}
                                            error={errors.subtotal}
                                        />
                                        <FormInput
                                            label="Tax Amount"
                                            name="tax_amount"
                                            type="number"
                                            step="0.01"
                                            value={data.tax_amount}
                                            onChange={v => handleAmountChange('tax_amount', v)}
                                            error={errors.tax_amount}
                                        />
                                        <div>
                                            <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                                                Total Amount *
                                            </label>
                                            <div className="h-10 flex items-center justify-end px-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                                                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                                                    {formatNumber(data.total_amount, 2)}
                                                </span>
                                            </div>
                                            {errors.total_amount && (
                                                <p className="text-xs text-red-500 mt-1">
                                                    {errors.total_amount}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-4">
                            <div className="card p-6 space-y-4 lg:sticky lg:top-24">
                                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-200 dark:border-slate-700 pb-2">
                                    Settings & Reason
                                </h2>

                                <FormInput
                                    label="Exchange Rate"
                                    name="exchange_rate"
                                    type="number"
                                    step="0.0001"
                                    value={data.exchange_rate}
                                    onChange={v => setData('exchange_rate', v)}
                                    error={errors.exchange_rate}
                                />

                                <FormInput
                                    label="Status"
                                    name="status"
                                    type="select"
                                    value={data.status}
                                    onChange={v => setData('status', v)}
                                    error={errors.status}
                                    options={STATUS_OPTIONS}
                                    required
                                />

                                <div className="border-t border-gray-200 dark:border-slate-700"></div>

                                <div>
                                    <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                                        Reason
                                    </label>
                                    <textarea
                                        name="reason"
                                        rows={4}
                                        value={data.reason}
                                        onChange={(e) => setData('reason', e.target.value)}
                                        className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                                        placeholder="e.g., Goods returned, Supplier overbilling..."
                                    />
                                    {errors.reason && (
                                        <p className="text-xs text-red-500 mt-1">{errors.reason}</p>
                                    )}
                                </div>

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
                                    <Link href={route('finance.debit-notes.index')}>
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