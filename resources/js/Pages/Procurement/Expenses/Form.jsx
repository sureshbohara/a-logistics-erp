import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, ArrowLeft, Loader2, Wallet } from 'lucide-react';

export default function ProcurementExpenseForm({ expense, suppliers = [], jobs = [], purchaseOrders = [], currencies = [] }) {
    const isEdit = !!expense;
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, put, processing, errors } = useForm({
        supplier_id: expense?.supplier_id ?? '',
        job_id: expense?.job_id ?? '',
        purchase_order_id: expense?.purchase_order_id ?? '',
        expense_type: expense?.expense_type ?? 'freight',
        description: expense?.description ?? '',
        amount: expense?.amount ?? '',
        currency_id: expense?.currency_id ?? (currencies[0]?.value ?? ''),
        exchange_rate: expense?.exchange_rate ?? 1,
        expense_date: expense?.expense_date ? String(expense.expense_date).slice(0, 10) : today,
        status: expense?.status ?? 'pending',
        receipt_file_key: expense?.receipt_file_key ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('procurement.expenses.update', expense.id) : route('procurement.expenses.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Procurement Expense' : 'New Procurement Expense'}>
            <Head title={isEdit ? 'Edit Procurement Expense' : 'New Procurement Expense'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle={isEdit ? 'Edit Expense' : 'New Expense'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Procurement Expenses', href: route('procurement.expenses.index') },
                    ]} />
                    <Link href={route('procurement.expenses.index')}>
                        <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <div className="card p-6 space-y-6">
                                <div>
                                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                        <Wallet className="w-5 h-5 text-blue-600" /> Expense Details
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput label="Supplier" name="supplier_id" type="select" value={data.supplier_id} onChange={v => setData('supplier_id', v)} error={errors.supplier_id} options={suppliers} required />
                                        <FormInput label="Expense Type" name="expense_type" type="select" value={data.expense_type} onChange={v => setData('expense_type', v)} error={errors.expense_type} options={[
                                            { value: 'freight', label: 'Freight Charges' },
                                            { value: 'customs', label: 'Customs / Duty' },
                                            { value: 'handling', label: 'Handling / Loading' },
                                            { value: 'insurance', label: 'Insurance' },
                                            { value: 'other', label: 'Other' },
                                        ]} required />
                                        <FormInput label="Linked Job" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={[{ value: '', label: '— None —' }, ...jobs]} />
                                        <FormInput label="Linked PO" name="purchase_order_id" type="select" value={data.purchase_order_id} onChange={v => setData('purchase_order_id', v)} error={errors.purchase_order_id} options={[{ value: '', label: '— None —' }, ...purchaseOrders]} />
                                        <FormInput label="Expense Date" name="expense_date" type="date" value={data.expense_date} onChange={v => setData('expense_date', v)} error={errors.expense_date} required />
                                        <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={[
                                            { value: 'pending', label: 'Pending' },
                                            { value: 'approved', label: 'Approved' },
                                            { value: 'rejected', label: 'Rejected' },
                                        ]} required />
                                    </div>
                                </div>

                                <div>
                                   <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                                    <FormInput label="Description" name="description" type="text"  value={data.description} onChange={v => setData('description', v)} error={errors.description} placeholder="Detail about the expense..." />
                                    <FormInput label="Receipt File Key" name="receipt_file_key" value={data.receipt_file_key} onChange={v => setData('receipt_file_key', v)} error={errors.receipt_file_key} placeholder="e.g., receipts/inv-001.pdf" />
                                </div>
                               </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-5">
                                <h2 className="text-lg font-semibold mb-2">Amount & Settings</h2>
                                
                                <FormInput label="Amount" name="amount" type="number" step="0.01" value={data.amount} onChange={v => setData('amount', v)} error={errors.amount} required />
                                <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required />
                                <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.0001" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} />

                                <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Expense' : 'Create Expense'}</>}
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