import React, { useMemo } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Receipt, Save, ArrowLeft, Loader2 } from 'lucide-react';
import LineItemsEditor from '@/Components/Finance/LineItemsEditor'; 
import { INVOICE_STATUS_OPTIONS } from '@/constants/options';

export default function InvoiceForm({
    invoice, customers = [], branches = [], currencies = [], paymentTerms = [], jobs = [], chargeCodes = [], taxRates = []
}) {
    const isEdit = !!invoice;
    const today = new Date().toISOString().split('T')[0];

    const initialItems = invoice?.items?.map(i => ({
        id: i.id, charge_code_id: i.charge_code_id ?? '', item_name: i.item_name ?? '',
        description: i.description ?? '', quantity: i.quantity ?? 1, unit: i.unit ?? 'job',
        unit_price: i.unit_price ?? 0, discount: i.discount ?? 0, tax_id: i.tax_id ?? '', tax_rate: i.tax_rate ?? 0,
    })) ?? [{ charge_code_id: '', item_name: '', description: '', quantity: 1, unit: 'job', unit_price: 0, discount: 0, tax_id: '', tax_rate: 0 }];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: invoice?.branch_id ?? (branches[0]?.value ?? ''),
        invoice_number: invoice?.invoice_number ?? '',
        customer_id: invoice?.customer_id ?? '',
        job_id: invoice?.job_id ?? '',
        invoice_date: invoice?.invoice_date ?? today,
        due_date: invoice?.due_date ?? '',
        payment_term_id: invoice?.payment_term_id ?? '',
        currency_id: invoice?.currency_id ?? (currencies[0]?.value ?? ''),
        exchange_rate: invoice?.exchange_rate ?? 1,
        status: invoice?.status ?? 'draft',
        notes: invoice?.notes ?? '',
        terms: invoice?.terms ?? '',
        items: initialItems,
    });


    const totals = useMemo(() => {
        let subtotal = 0, taxAmount = 0, discountTotal = 0;
        (data.items || []).forEach((item) => {
            const qty = Number(item.quantity) || 0;
            const price = Number(item.unit_price) || 0;
            const disc = Number(item.discount) || 0;
            const rate = Number(item.tax_rate) || 0;
            const line = qty * price;
            subtotal += line;
            discountTotal += disc;
            taxAmount += ((line - disc) * rate) / 100;
        });
        return {
            subtotal: subtotal.toFixed(2),
            taxAmount: taxAmount.toFixed(2),
            discountTotal: discountTotal.toFixed(2),
            total: (subtotal - discountTotal + taxAmount).toFixed(2),
        };
    }, [data.items]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('finance.invoices.update', invoice.id) : route('finance.invoices.store');
        
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Invoice' : 'New Invoice'}>
            <Head title={isEdit ? 'Edit Invoice' : 'New Invoice'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={isEdit ? 'Edit Invoice' : 'New Invoice'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Invoices', href: route('finance.invoices.index') },
                    ]} />
                    <Link href={route('finance.invoices.index')}>
                        <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <Receipt className="w-5 h-5 text-blue-600" /> Invoice Info
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Invoice Number" name="invoice_number" value={data.invoice_number} onChange={v => setData('invoice_number', v.toUpperCase())} error={errors.invoice_number} placeholder="Auto-generated" />
                                    <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={INVOICE_STATUS_OPTIONS} required />
                                    <FormInput label="Customer *" name="customer_id" type="select" value={data.customer_id} onChange={v => setData('customer_id', v)} error={errors.customer_id} options={customers} required />
                                    <FormInput label="Branch *" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required />
                                    <FormInput label="Job (Optional)" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={[{value:'', label:'— None —'}, ...jobs]} />
                                    <FormInput label="Invoice Date *" name="invoice_date" type="date" value={data.invoice_date} onChange={v => setData('invoice_date', v)} error={errors.invoice_date} required />
                                    <FormInput label="Due Date" name="due_date" type="date" value={data.due_date} onChange={v => setData('due_date', v)} error={errors.due_date} />
                                    <FormInput label="Currency *" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required />
                                </div>
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Line Items</h2>
                                <LineItemsEditor
                                    items={data.items}
                                    onChange={(items) => setData('items', items)}
                                    errors={errors}
                                    chargeCodes={chargeCodes}
                                    taxRates={taxRates}
                                />

                                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <div className="ml-auto max-w-xs space-y-2 text-sm">
                                        <div className="flex justify-between"><span>Subtotal:</span><span className="font-medium">{totals.subtotal}</span></div>
                                        <div className="flex justify-between"><span>Discount:</span><span className="font-medium text-red-600">-{totals.discountTotal}</span></div>
                                        <div className="flex justify-between"><span>Tax:</span><span className="font-medium">{totals.taxAmount}</span></div>
                                        <div className="flex justify-between text-lg pt-2 border-t border-gray-200 dark:border-slate-700">
                                            <span className="font-semibold">Total:</span>
                                            <span className="font-bold text-emerald-600">{totals.total}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4">Settings</h2>
                                <FormInput label="Payment Terms" name="payment_term_id" type="select" value={data.payment_term_id} onChange={v => setData('payment_term_id', v)} error={errors.payment_term_id} options={paymentTerms} />
                                <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.0001" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} />
                                <FormInput label="Notes" name="notes" type="textarea" rows={2} value={data.notes} onChange={v => setData('notes', v)} error={errors.notes} />
                                <FormInput label="Terms" name="terms" type="textarea" rows={2} value={data.terms} onChange={v => setData('terms', v)} error={errors.terms} />

                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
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