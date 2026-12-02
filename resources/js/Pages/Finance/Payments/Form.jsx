import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { CreditCard, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { PAYMENT_STATUS_OPTIONS, PAYMENT_METHODS, PAYMENT_DIRECTION_OPTIONS } from '@/constants/options';

export default function PaymentForm({ payment, customers = [], suppliers = [], branches = [], currencies = [] }) {
    const isEdit = !!payment;

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: payment?.branch_id ?? '',
        payment_number: payment?.payment_number ?? '',
        payment_direction: payment?.payment_direction ?? 'inbound',
        customer_id: payment?.customer_id ?? '',
        supplier_id: payment?.supplier_id ?? '',
        payment_type: payment?.payment_type ?? 'invoice_payment',
        payment_method: payment?.payment_method ?? 'bank',
        reference_number: payment?.reference_number ?? '',
        amount: payment?.amount ?? 0,
        currency_id: payment?.currency_id ?? '',
        exchange_rate: payment?.exchange_rate ?? 1,
        payment_date: payment?.payment_date ?? new Date().toISOString().split('T')[0],
        bank_name: payment?.bank_name ?? '',
        bank_account_number: payment?.bank_account_number ?? '',
        cheque_number: payment?.cheque_number ?? '',
        cheque_date: payment?.cheque_date ?? '',
        status: payment?.status ?? 'draft',
        notes: payment?.notes ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('finance.payments.update', payment.id) : route('finance.payments.store');
        method(url, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Payment' : 'New Payment'}>
            <Head title={isEdit ? 'Edit Payment' : 'New Payment'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={isEdit ? 'Edit Payment' : 'New Payment'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Payments', href: route('finance.payments.index') },
                    ]} />
                    <Link href={route('finance.payments.index')}>
                        <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <CreditCard className="w-5 h-5 text-blue-600" /> Payment Info
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Payment Number" name="payment_number" value={data.payment_number} onChange={v => setData('payment_number', v.toUpperCase())} error={errors.payment_number} placeholder="Auto-generated if blank" />
                                    <FormInput label="Payment Direction" name="payment_direction" type="select" value={data.payment_direction} onChange={v => setData('payment_direction', v)} error={errors.payment_direction} options={PAYMENT_DIRECTION_OPTIONS} required />
                                    <FormInput label="Payment Date" name="payment_date" type="date" value={data.payment_date} onChange={v => setData('payment_date', v)} error={errors.payment_date} required />
                                    <FormInput label="Payment Type" name="payment_type" value={data.payment_type} onChange={v => setData('payment_type', v)} error={errors.payment_type} required placeholder="invoice_payment, advance, refund" />
                                    <FormInput label="Payment Method" name="payment_method" type="select" value={data.payment_method} onChange={v => setData('payment_method', v)} error={errors.payment_method} options={PAYMENT_METHODS} />
                                    <FormInput label="Reference Number" name="reference_number" value={data.reference_number} onChange={v => setData('reference_number', v)} error={errors.reference_number} />
                                </div>
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">
                                    {data.payment_direction === 'inbound' ? 'Received From (Customer)' : 'Paid To (Supplier)'}
                                </h2>
                                {data.payment_direction === 'inbound' ? (
                                    <FormInput label="Customer" name="customer_id" type="select" value={data.customer_id} onChange={v => setData('customer_id', v)} error={errors.customer_id} options={customers.map(c => ({ value: c.id, label: c.company_name || c.contact_person }))} required />
                                ) : (
                                    <FormInput label="Supplier" name="supplier_id" type="select" value={data.supplier_id} onChange={v => setData('supplier_id', v)} error={errors.supplier_id} options={suppliers.map(s => ({ value: s.id, label: s.company_name }))} required />
                                )}
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Bank Details</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Bank Name" name="bank_name" value={data.bank_name} onChange={v => setData('bank_name', v)} error={errors.bank_name} />
                                    <FormInput label="Bank Account Number" name="bank_account_number" value={data.bank_account_number} onChange={v => setData('bank_account_number', v)} error={errors.bank_account_number} />
                                    <FormInput label="Cheque Number" name="cheque_number" value={data.cheque_number} onChange={v => setData('cheque_number', v)} error={errors.cheque_number} />
                                    <FormInput label="Cheque Date" name="cheque_date" type="date" value={data.cheque_date} onChange={v => setData('cheque_date', v)} error={errors.cheque_date} />
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4">Amount & Settings</h2>
                                <FormInput label="Amount" name="amount" type="number" value={data.amount} onChange={v => setData('amount', v)} error={errors.amount} required />
                                <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))} required />
                                <FormInput label="Exchange Rate" name="exchange_rate" type="number" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} />
                                <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={PAYMENT_STATUS_OPTIONS} required />
                                <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches.map(b => ({ value: b.id, label: b.branch_name }))} />
                                <FormInput label="Notes" name="notes" type="textarea" rows={3} value={data.notes} onChange={v => setData('notes', v)} error={errors.notes} />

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