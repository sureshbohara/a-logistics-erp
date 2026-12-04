import React, { useMemo } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { CreditCard, Save, ArrowLeft, Loader2, Plus, Trash2 } from 'lucide-react';
import { formatNumber, formatDate } from '@/Utils/date';

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'reconciled', label: 'Reconciled' },
    { value: 'cancelled', label: 'Cancelled' },
];

const DIRECTION_OPTIONS = [
    { value: 'inbound', label: 'Inbound (Received)' },
    { value: 'outbound', label: 'Outbound (Paid)' },
];

const METHOD_OPTIONS = [
    { value: 'bank', label: 'Bank Transfer' },
    { value: 'cheque', label: 'Cheque' },
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Card' },
    { value: 'esewa', label: 'eSewa' },
    { value: 'khalti', label: 'Khalti' },
];

const TYPE_OPTIONS = [
    { value: 'invoice_payment', label: 'Invoice Payment' },
    { value: 'bill_payment', label: 'Bill Payment' },
    { value: 'advance', label: 'Advance Payment' },
    { value: 'refund', label: 'Refund' },
    { value: 'other', label: 'Other' },
];

export default function PaymentForm({
    payment,
    customers = [],
    suppliers = [],
    branches = [],
    currencies = [],
    invoices = [],
    bills = [],
}) {
    const isEdit = !!payment;
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: payment?.branch_id ?? (branches[0]?.value ?? ''),
        payment_number: payment?.payment_number ?? '',
        payment_direction: payment?.payment_direction ?? 'inbound',
        customer_id: payment?.customer_id ?? '',
        supplier_id: payment?.supplier_id ?? '',
        payment_type: payment?.payment_type ?? 'invoice_payment',
        payment_method: payment?.payment_method ?? 'bank',
        reference_number: payment?.reference_number ?? '',
        amount: payment?.amount ?? '',
        currency_id: payment?.currency_id ?? (currencies[0]?.value ?? ''),
        exchange_rate: payment?.exchange_rate ?? 1,
        payment_date: payment?.payment_date ? formatDate(payment.payment_date) : today,
        bank_name: payment?.bank_name ?? '',
        bank_account_number: payment?.bank_account_number ?? '',
        cheque_number: payment?.cheque_number ?? '',
        cheque_date: payment?.cheque_date ?? '',
        status: payment?.status ?? 'draft',
        notes: payment?.notes ?? '',
        allocations: payment?.allocations?.map(a => ({
            document_type: a.document_type,
            document_id: a.document_id,
            amount: a.amount,
        })) ?? [],
    });

    const filteredDocuments = useMemo(() => {
        if (data.payment_direction === 'inbound') {
            return data.customer_id
                ? invoices.filter(inv => String(inv.customer_id) === String(data.customer_id))
                : [];
        }

        return data.supplier_id
            ? bills.filter(bill => String(bill.supplier_id) === String(data.supplier_id))
            : [];
    }, [data.payment_direction, data.customer_id, data.supplier_id, invoices, bills]);

    const addAllocation = () => {
        setData('allocations', [
            ...data.allocations,
            {
                document_type: data.payment_direction === 'inbound' ? 'invoice' : 'bill',
                document_id: '',
                amount: 0,
            },
        ]);
    };

    const removeAllocation = (index) => {
        setData('allocations', data.allocations.filter((_, i) => i !== index));
    };

    const updateAllocation = (index, field, value) => {
        const newAllocations = [...data.allocations];
        newAllocations[index] = { ...newAllocations[index], [field]: value };
        setData('allocations', newAllocations);
    };

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('finance.payments.update', payment.id)
            : route('finance.payments.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Payment' : 'New Payment'}>
            <Head title={isEdit ? 'Edit Payment' : 'New Payment'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Finance"
                        subTitle={isEdit ? 'Edit Payment' : 'New Payment'}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Payments', href: route('finance.payments.index') },
                        ]}
                    />
                    <Link href={route('finance.payments.index')}>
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
                                        <CreditCard className="w-5 h-5 text-blue-600" />
                                        Payment Info
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput
                                            label="Payment Number"
                                            name="payment_number"
                                            value={data.payment_number}
                                            onChange={v => setData('payment_number', v.toUpperCase())}
                                            error={errors.payment_number}
                                            placeholder="Auto-generated if blank"
                                        />
                                        <FormInput
                                            label="Payment Direction"
                                            name="payment_direction"
                                            type="select"
                                            value={data.payment_direction}
                                            onChange={v => setData('payment_direction', v)}
                                            error={errors.payment_direction}
                                            options={DIRECTION_OPTIONS}
                                            required
                                        />
                                        <FormInput
                                            label="Payment Date"
                                            name="payment_date"
                                            type="date"
                                            value={data.payment_date}
                                            onChange={v => setData('payment_date', v)}
                                            error={errors.payment_date}
                                            required
                                        />
                                        <FormInput
                                            label="Payment Type"
                                            name="payment_type"
                                            type="select"
                                            value={data.payment_type}
                                            onChange={v => setData('payment_type', v)}
                                            error={errors.payment_type}
                                            options={TYPE_OPTIONS}
                                            required
                                        />
                                        <FormInput
                                            label="Payment Method"
                                            name="payment_method"
                                            type="select"
                                            value={data.payment_method}
                                            onChange={v => setData('payment_method', v)}
                                            error={errors.payment_method}
                                            options={METHOD_OPTIONS}
                                            placeholder="Select payment method"
                                        />
                                        <FormInput
                                            label="Reference Number"
                                            name="reference_number"
                                            value={data.reference_number}
                                            onChange={v => setData('reference_number', v)}
                                            error={errors.reference_number}
                                            placeholder="e.g., TXN-12345, REF-ABC"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <h2 className="text-lg font-semibold mb-4">
                                        {data.payment_direction === 'inbound'
                                            ? 'Received From (Customer)'
                                            : 'Paid To (Supplier)'}
                                    </h2>
                                    {data.payment_direction === 'inbound' ? (
                                        <FormInput
                                            label="Customer"
                                            name="customer_id"
                                            type="select"
                                            value={data.customer_id}
                                            onChange={v => setData('customer_id', v)}
                                            error={errors.customer_id}
                                            options={customers}
                                            required
                                            placeholder="Select customer"
                                        />
                                    ) : (
                                        <FormInput
                                            label="Supplier"
                                            name="supplier_id"
                                            type="select"
                                            value={data.supplier_id}
                                            onChange={v => setData('supplier_id', v)}
                                            error={errors.supplier_id}
                                            options={suppliers}
                                            required
                                            placeholder="Select supplier"
                                        />
                                    )}
                                </div>

                                <div className="p-4 -mx-4 rounded-lg bg-blue-50/50 dark:bg-slate-800/50 border border-blue-100 dark:border-slate-700">
                                    <div className="flex justify-between items-center mb-4">
                                        <h2 className="text-lg font-semibold">
                                            Allocations
                                            <span className="text-sm font-normal text-gray-500 ml-2">
                                                (Link to Invoices/Bills)
                                            </span>
                                        </h2>
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="sm"
                                            onClick={addAllocation}
                                        >
                                            <Plus className="w-4 h-4 mr-1.5" /> Add Allocation
                                        </Button>
                                    </div>

                                    {data.allocations.length === 0 ? (
                                        <div className="text-center py-8 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900">
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                No allocations added. Click "Add Allocation" to link this payment to an invoice or bill.
                                            </p>
                                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                                                💡 Tip: Select a {data.payment_direction === 'inbound' ? 'customer' : 'supplier'} first to see their open documents.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {data.allocations.map((allocation, index) => (
                                                <div
                                                    key={index}
                                                    className="p-4 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900"
                                                >
                                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                                                        <div className="md:col-span-5">
                                                            <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                                                                Document
                                                            </label>
                                                            <select
                                                                value={allocation.document_id}
                                                                onChange={(e) => updateAllocation(index, 'document_id', e.target.value)}
                                                                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                                            >
                                                                <option value="">Select Document</option>
                                                                {filteredDocuments.map(doc => {
                                                                    const docNumber = doc.invoice_number || doc.bill_number;
                                                                    const balance = doc.balance_amount || 0;
                                                                    return (
                                                                        <option key={doc.id} value={doc.id}>
                                                                            {docNumber} - Balance: {formatNumber(balance, 2)} ({doc.status})
                                                                        </option>
                                                                    );
                                                                })}
                                                            </select>
                                                            {errors[`allocations.${index}.document_id`] && (
                                                                <p className="text-xs text-red-500 mt-1">
                                                                    {errors[`allocations.${index}.document_id`]}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="md:col-span-3">
                                                            <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                                                                Amount *
                                                            </label>
                                                            <input
                                                                type="number"
                                                                min="0.01"
                                                                step="0.01"
                                                                value={allocation.amount}
                                                                onChange={(e) => updateAllocation(index, 'amount', e.target.value)}
                                                                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-right"
                                                                placeholder="0.00"
                                                            />
                                                        </div>
                                                        <div className="md:col-span-4 flex items-end justify-end">
                                                            <button
                                                                type="button"
                                                                onClick={() => removeAllocation(index)}
                                                                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                                title="Remove"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <h2 className="text-lg font-semibold mb-4">Bank Details</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput
                                            label="Bank Name"
                                            name="bank_name"
                                            value={data.bank_name}
                                            onChange={v => setData('bank_name', v)}
                                            error={errors.bank_name}
                                            placeholder="e.g., Nepal Bank Limited"
                                        />
                                        <FormInput
                                            label="Bank Account Number"
                                            name="bank_account_number"
                                            value={data.bank_account_number}
                                            onChange={v => setData('bank_account_number', v)}
                                            error={errors.bank_account_number}
                                            placeholder="e.g., 0123456789012345"
                                        />
                                        <FormInput
                                            label="Cheque Number"
                                            name="cheque_number"
                                            value={data.cheque_number}
                                            onChange={v => setData('cheque_number', v)}
                                            error={errors.cheque_number}
                                            placeholder="e.g., CHQ-001234"
                                        />
                                        <FormInput
                                            label="Cheque Date"
                                            name="cheque_date"
                                            type="date"
                                            value={data.cheque_date}
                                            onChange={v => setData('cheque_date', v)}
                                            error={errors.cheque_date}
                                            placeholder="Select cheque date"
                                        />
                                    </div>
                                </div>

                            </div>
                        </div>

                        <div className="lg:col-span-4">
                            <div className="card p-6 space-y-4 lg:sticky lg:top-24">
                                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-200 dark:border-slate-700 pb-2">
                                    Amount & Settings
                                </h2>

                                <div>
                                    <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                                        Amount *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        className="w-full h-10 px-3 text-sm rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 font-bold focus:ring-2 focus:ring-emerald-500 outline-none text-right"
                                        placeholder="0.00"
                                    />
                                    {errors.amount && (
                                        <p className="text-xs text-red-500 mt-1">{errors.amount}</p>
                                    )}
                                </div>

                                <FormInput
                                    label="Currency"
                                    name="currency_id"
                                    type="select"
                                    value={data.currency_id}
                                    onChange={v => setData('currency_id', v)}
                                    error={errors.currency_id}
                                    options={currencies}
                                    required
                                    placeholder="Select currency"
                                />

                                <FormInput
                                    label="Exchange Rate"
                                    name="exchange_rate"
                                    type="number"
                                    step="0.0001"
                                    value={data.exchange_rate}
                                    onChange={v => setData('exchange_rate', v)}
                                    error={errors.exchange_rate}
                                    placeholder="e.g., 1.0000"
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
                                    placeholder="Select status"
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

                                <div className="border-t border-gray-200 dark:border-slate-700"></div>

                                <div>
                                    <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                                        Notes
                                    </label>
                                    <textarea
                                        name="notes"
                                        rows={3}
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                        placeholder="Optional notes about this payment..."
                                    />
                                    {errors.notes && (
                                        <p className="text-xs text-red-500 mt-1">{errors.notes}</p>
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
                                    <Link href={route('finance.payments.index')}>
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