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

export default function CreditNoteForm({ creditNote, customers, branches, currencies, invoices = [] }) {
    const isEdit = !!creditNote;
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: creditNote?.branch_id ?? (branches[0]?.id ?? ''),
        credit_note_number: creditNote?.credit_note_number ?? '',
        customer_id: creditNote?.customer_id ?? '',
        invoice_id: creditNote?.invoice_id ?? '',
        credit_note_date: creditNote?.credit_note_date ? formatDate(creditNote.credit_note_date) : today,
        currency_id: creditNote?.currency_id ?? (currencies[0]?.id ?? ''),
        exchange_rate: creditNote?.exchange_rate ?? 1,
        subtotal: creditNote?.subtotal ?? 0,
        tax_amount: creditNote?.tax_amount ?? 0,
        total_amount: creditNote?.total_amount ?? 0,
        status: creditNote?.status ?? 'draft',
        reason: creditNote?.reason ?? '',
    });

    const handleAmountChange = (field, value) => {
        const newData = { ...data, [field]: value };
        const subtotal = Number(newData.subtotal) || 0;
        const tax = Number(newData.tax_amount) || 0;
        newData.total_amount = subtotal + tax;
        setData(newData);
    };

    const filteredInvoices = useMemo(() => {
        const currentInvoice = isEdit && creditNote?.invoice_id 
            ? invoices.find(inv => String(inv.id) === String(creditNote.invoice_id))
            : null;
        const customerInvoices = data.customer_id 
            ? invoices.filter(inv => String(inv.customer_id) === String(data.customer_id))
            : [];
        const mergedInvoices = currentInvoice 
            ? [...customerInvoices.filter(inv => String(inv.id) !== String(currentInvoice.id)), currentInvoice]
            : customerInvoices;

        return mergedInvoices;
    }, [data.customer_id, invoices, isEdit, creditNote?.invoice_id]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('finance.credit-notes.update', creditNote.id) : route('finance.credit-notes.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Credit Note' : 'New Credit Note'}>
            <Head title={isEdit ? 'Edit Credit Note' : 'New Credit Note'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={isEdit ? 'Edit Credit Note' : 'New Credit Note'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Credit Notes', href: route('finance.credit-notes.index') },
                    ]} />
                    <Link href={route('finance.credit-notes.index')}>
                        <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                    
                        <div className="lg:col-span-8 space-y-6">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-blue-600" /> Credit Note Details
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="CN Number" name="credit_note_number" value={data.credit_note_number} onChange={v => setData('credit_note_number', v.toUpperCase())} error={errors.credit_note_number} placeholder="Auto-generated" />
                                    <FormInput label="Customer" name="customer_id" type="select" value={data.customer_id} onChange={v => setData('customer_id', v)} error={errors.customer_id} options={customers.map(c => ({ value: c.id, label: c.company_name || c.customer_code }))} required />
                                    <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches.map(b => ({ value: b.id, label: b.branch_name }))} />
                                    <FormInput label="CN Date" name="credit_note_date" type="date" value={data.credit_note_date} onChange={v => setData('credit_note_date', v)} error={errors.credit_note_date} required />
                                    <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))} required />
                                    
                             
                                    <FormInput 
                                        label="Linked Invoice" 
                                        name="invoice_id" 
                                        type="select" 
                                        value={data.invoice_id} 
                                        onChange={v => setData('invoice_id', v)} 
                                        error={errors.invoice_id} 
                                        options={[
                                            { value: '', label: '— None —' },
                                            ...filteredInvoices.map(inv => ({ 
                                                value: inv.id, 
                                                label: `${inv.invoice_number} - ${formatNumber(inv.total_amount, 2)} (${inv.status})` 
                                            }))
                                        ]} 
                                    />
                                    
                             
                                    <div className="md:col-span-2">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            💡 Tip: Select a customer first to see their invoices. Only sent/partial/overdue invoices are shown.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-4">Amount Details</h2>
                                <div className="p-4 rounded-lg bg-blue-50/50 dark:bg-slate-800/50 border border-blue-100 dark:border-slate-700">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <FormInput label="Subtotal" name="subtotal" type="number" step="0.01" value={data.subtotal} onChange={v => handleAmountChange('subtotal', v)} error={errors.subtotal} />
                                        <FormInput label="Tax Amount" name="tax_amount" type="number" step="0.01" value={data.tax_amount} onChange={v => handleAmountChange('tax_amount', v)} error={errors.tax_amount} />
                                        <div>
                                            <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Total Amount *</label>
                                            <div className="h-10 flex items-center justify-end px-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                                                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{formatNumber(data.total_amount, 2)}</span>
                                            </div>
                                            {errors.total_amount && <p className="text-xs text-red-500 mt-1">{errors.total_amount}</p>}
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
                                <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.0001" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} />
                                <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={STATUS_OPTIONS} required />
                                <div className="border-t border-gray-200 dark:border-slate-700"></div>
                                <div>
                                    <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Reason</label>
                                    <textarea
                                        name="reason"
                                        rows={4}
                                        value={data.reason}
                                        onChange={(e) => setData('reason', e.target.value)}
                                        className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                        placeholder="e.g., Goods returned, Overbilling..."
                                    />
                                    {errors.reason && <p className="text-xs text-red-500 mt-1">{errors.reason}</p>}
                                </div>
                                <div className="border-t border-gray-200 dark:border-slate-700"></div>
                                <div className="space-y-3 pt-1">
                                    <Button type="submit" variant="primary" isLoading={processing} className="w-full">
                                        {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update' : 'Create'}</>}
                                    </Button>
                                    <Link href={route('finance.credit-notes.index')}>
                                        <Button variant="secondary" className="w-full">Cancel</Button>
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