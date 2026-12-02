import React, { useMemo } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Receipt, Save, ArrowLeft, Loader2 } from 'lucide-react';
import LineItemsEditor from '@/Components/Finance/LineItemsEditor'; 

const BILL_STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' }, { value: 'received', label: 'Received' },
    { value: 'partial', label: 'Partial' }, { value: 'paid', label: 'Paid' },
    { value: 'overdue', label: 'Overdue' }, { value: 'cancelled', label: 'Cancelled' }
];

export default function BillForm({ bill, suppliers = [], branches = [], currencies = [], jobs = [], chargeCodes = [], taxRates = [] }) {
    const isEdit = !!bill;
    const today = new Date().toISOString().split('T')[0];

    const initialItems = bill?.items?.map(i => ({
        id: i.id, charge_code_id: i.charge_code_id ?? '', item_name: i.item_name ?? '',
        description: i.description ?? '', quantity: i.quantity ?? 1, unit: i.unit ?? 'job',
        unit_price: i.unit_price ?? 0, discount: i.discount ?? 0, tax_id: i.tax_id ?? '', tax_rate: i.tax_rate ?? 0,
    })) ?? [{ charge_code_id: '', item_name: '', description: '', quantity: 1, unit: 'job', unit_price: 0, discount: 0, tax_id: '', tax_rate: 0 }];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: bill?.branch_id ?? (branches[0]?.value ?? ''),
        bill_number: bill?.bill_number ?? '',
        supplier_bill_number: bill?.supplier_bill_number ?? '',
        supplier_id: bill?.supplier_id ?? '',
        job_id: bill?.job_id ?? '',
        bill_date: bill?.bill_date ?? today,
        due_date: bill?.due_date ?? '',
        currency_id: bill?.currency_id ?? (currencies[0]?.value ?? ''),
        exchange_rate: bill?.exchange_rate ?? 1,
        status: bill?.status ?? 'draft',
        notes: bill?.notes ?? '',
        items: initialItems,
    });

    const totals = useMemo(() => {
        let subtotal = 0, taxAmount = 0, discountTotal = 0;
        (data.items || []).forEach((item) => {
            const line = (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
            const disc = Number(item.discount) || 0;
            const rate = Number(item.tax_rate) || 0;
            subtotal += line;
            discountTotal += disc;
            taxAmount += ((line - disc) * rate) / 100;
        });
        return {
            subtotal: subtotal.toFixed(2), taxAmount: taxAmount.toFixed(2),
            discountTotal: discountTotal.toFixed(2), total: (subtotal - discountTotal + taxAmount).toFixed(2),
        };
    }, [data.items]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('finance.bills.update', bill.id) : route('finance.bills.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Bill' : 'New Bill'}>
            <Head title={isEdit ? 'Edit Bill' : 'New Bill'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={isEdit ? 'Edit Bill' : 'New Bill'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Bills (AP)', href: route('finance.bills.index') },
                    ]} />
                    <Link href={route('finance.bills.index')}><Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button></Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2"><Receipt className="w-5 h-5 text-blue-600" /> Bill Info</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Bill Number" name="bill_number" value={data.bill_number} onChange={v => setData('bill_number', v.toUpperCase())} error={errors.bill_number} placeholder="Auto-generated" />
                                    <FormInput label="Supplier Bill #" name="supplier_bill_number" value={data.supplier_bill_number} onChange={v => setData('supplier_bill_number', v)} error={errors.supplier_bill_number} />
                                    <FormInput label="Supplier *" name="supplier_id" type="select" value={data.supplier_id} onChange={v => setData('supplier_id', v)} error={errors.supplier_id} options={suppliers} required />
                                    <FormInput label="Branch *" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required />
                                    <FormInput label="Job (Optional)" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={[{value:'', label:'— None —'}, ...jobs]} />
                                    <FormInput label="Bill Date *" name="bill_date" type="date" value={data.bill_date} onChange={v => setData('bill_date', v)} error={errors.bill_date} required />
                                    <FormInput label="Due Date" name="due_date" type="date" value={data.due_date} onChange={v => setData('due_date', v)} error={errors.due_date} />
                                    <FormInput label="Currency *" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required />
                                </div>
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Bill Items</h2>
                                <LineItemsEditor items={data.items} onChange={(items) => setData('items', items)} errors={errors} chargeCodes={chargeCodes} taxRates={taxRates} />
                                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <div className="ml-auto max-w-xs space-y-2 text-sm">
                                        <div className="flex justify-between"><span>Subtotal:</span><span className="font-medium">{totals.subtotal}</span></div>
                                        <div className="flex justify-between"><span>Discount:</span><span className="font-medium text-red-600">-{totals.discountTotal}</span></div>
                                        <div className="flex justify-between"><span>Tax:</span><span className="font-medium">{totals.taxAmount}</span></div>
                                        <div className="flex justify-between text-lg pt-2 border-t border-gray-200 dark:border-slate-700">
                                            <span className="font-semibold">Total:</span><span className="font-bold text-emerald-600">{totals.total}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4">Settings</h2>
                                <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={BILL_STATUS_OPTIONS} required />
                                <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.0001" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} />
                                <FormInput label="Notes" name="notes" type="textarea" rows={3} value={data.notes} onChange={v => setData('notes', v)} error={errors.notes} />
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