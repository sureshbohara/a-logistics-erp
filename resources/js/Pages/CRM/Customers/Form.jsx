import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Users, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { CUSTOMER_TYPES, CUSTOMER_STATUS_OPTIONS } from '@/constants/options';

export default function CustomerForm({ customer, dropdownData = {} }) {
    const isEdit = !!customer;

    const { data, setData, post, put, processing, errors } = useForm({
        customer_code: customer?.customer_code ?? '',
        customer_type: customer?.customer_type ?? 'individual',
        company_name: customer?.company_name ?? '',
        contact_person: customer?.contact_person ?? '',
        email: customer?.email ?? '',
        phone: customer?.phone ?? '',
        alternate_phone: customer?.alternate_phone ?? '',
        pan_number: customer?.pan_number ?? '',
        vat_number: customer?.vat_number ?? '',
        billing_address: customer?.billing_address ?? '',
        shipping_address: customer?.shipping_address ?? '',
        country_id: customer?.country_id ?? '',
        credit_limit: customer?.credit_limit ?? 0,
        payment_terms: customer?.payment_terms ?? '',
        payment_term_id: customer?.payment_term_id ?? '',
        currency_id: customer?.currency_id ?? '',
        assigned_sales_person_id: customer?.assigned_sales_person_id ?? '',
        status: customer?.status ?? 'active',
        notes: customer?.notes ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('crm.customers.update', customer.id) : route('crm.customers.store');
        method(url, data, { preserveScroll: true });
    };

    const countries = (dropdownData.countries ?? []).map((c) => ({
        value: c.value ?? c.id,
        label: c.label ?? c.country_name,
    }));

    const currencies = (dropdownData.currencies ?? []).map((c) => ({
        value: c.value ?? c.id,
        label: c.label ?? `${c.code} - ${c.name}`,
    }));

    const paymentTerms = (dropdownData.paymentTerms ?? []).map((p) => ({
        value: p.value ?? p.id,
        label: p.label ?? p.term_name,
    }));

    const salesPeople = (dropdownData.salesPeople ?? []).map((s) => ({
        value: s.value ?? s.id,
        label: s.label ?? `${s.first_name} ${s.last_name}`,
    }));

    return (
        <AppLayout title={isEdit ? 'Edit Customer' : 'Create Customer'}>
            <Head title={isEdit ? 'Edit Customer' : 'Create Customer'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="CRM"
                        subTitle={isEdit ? 'Edit Customer' : 'Create Customer'}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Customers', href: route('crm.customers.index') },
                        ]}
                    />
                    <Link href={route('crm.customers.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* LEFT — Main info */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <Users className="w-5 h-5 text-emerald-600" /> Basic Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Customer Code" name="customer_code" value={data.customer_code} onChange={v => setData('customer_code', v.toUpperCase())} error={errors.customer_code} required placeholder="e.g., CUS-00001" />
                                    <FormInput label="Customer Type" name="customer_type" type="select" value={data.customer_type} onChange={v => setData('customer_type', v)} error={errors.customer_type} options={CUSTOMER_TYPES} required />
                                    <FormInput label="Company Name" name="company_name" value={data.company_name} onChange={v => setData('company_name', v)} error={errors.company_name} placeholder="e.g., ABC Pvt Ltd" />
                                    <FormInput label="Contact Person" name="contact_person" value={data.contact_person} onChange={v => setData('contact_person', v)} error={errors.contact_person} placeholder="e.g., Ram Sharma" />
                                    <FormInput label="Email" name="email" type="email" value={data.email} onChange={v => setData('email', v)} error={errors.email} placeholder="e.g., info@abc.com" />
                                    <FormInput label="Phone" name="phone" value={data.phone} onChange={v => setData('phone', v)} error={errors.phone} required placeholder="e.g., 98XXXXXXXX" />
                                    <FormInput label="Alternate Phone" name="alternate_phone" value={data.alternate_phone} onChange={v => setData('alternate_phone', v)} error={errors.alternate_phone} placeholder="Optional" />
                                    <FormInput label="PAN Number" name="pan_number" value={data.pan_number} onChange={v => setData('pan_number', v)} error={errors.pan_number} placeholder="PAN" />
                                    <FormInput label="VAT Number" name="vat_number" value={data.vat_number} onChange={v => setData('vat_number', v)} error={errors.vat_number} placeholder="VAT" />
                                </div>
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Address Details</h2>
                                <div className="space-y-4">
                                    <FormInput label="Billing Address" name="billing_address" type="textarea" rows={3} value={data.billing_address} onChange={v => setData('billing_address', v)} error={errors.billing_address} placeholder="Full billing address..." />
                                    <FormInput label="Shipping Address" name="shipping_address" type="textarea" rows={3} value={data.shipping_address} onChange={v => setData('shipping_address', v)} error={errors.shipping_address} placeholder="Full shipping address..." />
                                </div>
                            </div>
                        </div>

                        {/* RIGHT — Settings */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24">
                                <h2 className="text-lg font-semibold mb-5">Settings</h2>
                                <div className="space-y-4">
                                    <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={CUSTOMER_STATUS_OPTIONS} required />
                                    <FormInput label="Country" name="country_id" type="select" value={data.country_id} onChange={v => setData('country_id', v)} error={errors.country_id} options={countries} />
                                    <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} />
                                    <FormInput label="Payment Terms" name="payment_term_id" type="select" value={data.payment_term_id} onChange={v => setData('payment_term_id', v)} error={errors.payment_term_id} options={paymentTerms} />
                                    <FormInput label="Credit Limit" name="credit_limit" type="number" value={data.credit_limit} onChange={v => setData('credit_limit', v)} error={errors.credit_limit} />
                                    <FormInput label="Assigned Sales Person" name="assigned_sales_person_id" type="select" value={data.assigned_sales_person_id} onChange={v => setData('assigned_sales_person_id', v)} error={errors.assigned_sales_person_id} options={salesPeople} />
                                    <FormInput label="Notes" name="notes" type="textarea" rows={3} value={data.notes} onChange={v => setData('notes', v)} error={errors.notes} placeholder="Internal notes..." />
                                </div>

                                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Customer' : 'Create Customer'}</>
                                        )}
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