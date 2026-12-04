import React, { useMemo } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Wallet, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { formatDate } from '@/Utils/date'; 
import ExpenseItemsEditor from '@/Components/Finance/ExpenseItemsEditor';

export default function ExpenseForm({
    expense,
    employees = [],
    categories = [],
    branches = [],
    departments = [],
    currencies = [],
    jobs = [],
}) {
    const isEdit = !!expense;
    const today = new Date().toISOString().split('T')[0];
    const initialItems = expense?.items?.map(i => ({
        id: i.id,
        item_description: i.item_description ?? '',
        quantity: i.quantity ?? 1,
        unit: i.unit ?? 'pcs',
        unit_price: i.unit_price ?? 0,
        receipt_number: i.receipt_number ?? '',
        receipt_date: i.receipt_date ? String(i.receipt_date).split('T')[0] : '',
        remarks: i.remarks ?? '',
    })) ?? [{ item_description: '', quantity: 1, unit: 'pcs', unit_price: 0, receipt_number: '', receipt_date: '', remarks: '' }];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: expense?.branch_id ?? (branches[0]?.value ?? ''),
        expense_number: expense?.expense_number ?? '',
        employee_id: expense?.employee_id ?? '',
        category_id: expense?.category_id ?? '',
        department_id: expense?.department_id ?? '',
        job_id: expense?.job_id ?? '',
        expense_date: expense?.expense_date ? formatDate(expense.expense_date) : today,
        expense_type: expense?.expense_type ?? 'reimbursement',
        description: expense?.description ?? '',
        currency_id: expense?.currency_id ?? (currencies[0]?.value ?? ''),
        exchange_rate: expense?.exchange_rate ?? 1,
        status: expense?.status ?? 'draft',
        items: initialItems,
    });

    const totals = useMemo(() => {
        return (data.items || []).reduce((sum, item) => {
            return sum + ((Number(item.quantity) || 0) * (Number(item.unit_price) || 0));
        }, 0).toFixed(2);
    }, [data.items]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('finance.expenses.update', expense.id) : route('finance.expenses.store');
        
        const payload = {
            ...data,
            amount: totals,
            base_amount: (totals * (Number(data.exchange_rate) || 1)).toFixed(2)
        };

        method(url, payload, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Expense' : 'New Expense'}>
            <Head title={isEdit ? 'Edit Expense' : 'New Expense'} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={isEdit ? 'Edit Expense' : 'New Expense'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Expenses', href: route('finance.expenses.index') },
                    ]} />
                    <Link href={route('finance.expenses.index')}>
                        <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 
                        <div className="lg:col-span-2 space-y-6">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <Wallet className="w-5 h-5 text-blue-600" /> Expense Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Expense Number" name="expense_number" value={data.expense_number} onChange={v => setData('expense_number', v.toUpperCase())} error={errors.expense_number} placeholder="Auto-generated if blank" />
                                    <FormInput label="Expense Date" name="expense_date" type="date" value={data.expense_date} onChange={v => setData('expense_date', v)} error={errors.expense_date} required />
                                    
                                    <FormInput label="Employee" name="employee_id" type="select" value={data.employee_id} onChange={v => setData('employee_id', v)} error={errors.employee_id} options={employees} required />
                                    <FormInput label="Department" name="department_id" type="select" value={data.department_id} onChange={v => setData('department_id', v)} error={errors.department_id} options={departments} />
                                    
                                    <FormInput label="Category" name="category_id" type="select" value={data.category_id} onChange={v => setData('category_id', v)} error={errors.category_id} options={categories} />
                                    <FormInput label="Job (Optional)" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={jobs} />
                                    
                                    <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} />
                                    <FormInput label="Expense Type" name="expense_type" type="select" value={data.expense_type} onChange={v => setData('expense_type', v)} error={errors.expense_type} options={[
                                        { value: 'reimbursement', label: 'Reimbursement' }, 
                                        { value: 'petty_cash', label: 'Petty Cash' }, 
                                        { value: 'corporate_card', label: 'Corporate Card' }, 
                                        { value: 'other', label: 'Other' }
                                    ]} required />
                                </div>
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    Expense Items
                                </h2>
                                <ExpenseItemsEditor
                                    items={data.items}
                                    onChange={(items) => setData('items', items)}
                                    errors={errors}
                                />
                            </div>
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-5">
                                <h2 className="text-lg font-semibold mb-2">Settings & Summary</h2>
                                
                                <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={[
                                    { value: 'draft', label: 'Draft' },
                                    { value: 'submitted', label: 'Submitted' },
                                    { value: 'approved', label: 'Approved' },
                                    { value: 'rejected', label: 'Rejected' },
                                    { value: 'paid', label: 'Paid' },
                                ]} required />

                             
                                    <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required />
                                    <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.0001" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} />
                     

                                <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-700 space-y-3">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">Total Items:</span>
                                        <span className="font-medium">{data.items.length}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">Subtotal:</span>
                                        <span className="font-medium">{Number(totals).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                    </div>
                                    <div className="border-t border-gray-200 dark:border-slate-700 pt-3 flex justify-between items-center">
                                        <span className="font-semibold text-gray-900 dark:text-white">Total Amount</span>
                                        <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                                            {Number(totals).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                </div>

                                <FormInput label="Description / Remarks" name="description" type="textarea" rows={3} value={data.description} onChange={v => setData('description', v)} error={errors.description} placeholder="Overall purpose of this expense..." />

                                <div className="pt-2">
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