import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { UserPlus, Save, ArrowLeft, Loader2, Banknote } from 'lucide-react';
import { SUPPLIER_TYPES, SUPPLIER_STATUS_OPTIONS } from '@/constants/options';

export default function SupplierForm({ supplier, countries = [], currencies = [], paymentTerms = [] }) {
    const isEdit = !!supplier;

    const { data, setData, post, put, processing, errors } = useForm({
        supplier_code: supplier?.supplier_code ?? '',
        supplier_type: supplier?.supplier_type ?? 'service',
        company_name: supplier?.company_name ?? '',
        contact_person: supplier?.contact_person ?? '',
        email: supplier?.email ?? '',
        phone: supplier?.phone ?? '',
        alternate_phone: supplier?.alternate_phone ?? '',
        pan_number: supplier?.pan_number ?? '',
        vat_number: supplier?.vat_number ?? '',
        address: supplier?.address ?? '',
        country_id: supplier?.country_id ?? '',
        currency_id: supplier?.currency_id ?? '',
        payment_terms: supplier?.payment_terms ?? '',
        payment_term_id: supplier?.payment_term_id ?? '',
        bank_name: supplier?.bank_name ?? '',
        bank_account_name: supplier?.bank_account_name ?? '',
        bank_account_number_encrypted: '',
        status: supplier?.status ?? 'active',
        notes: supplier?.notes ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('crm.suppliers.update', supplier.id) : route('crm.suppliers.store');
        method(url, data, { preserveScroll: true });
    };


    const countryOptions = (countries ?? []).map((c) => ({
        value: c.value ?? c.id,
        label: c.label ?? c.country_name,
    }));

    const currencyOptions = (currencies ?? []).map((c) => ({
        value: c.value ?? c.id,
        label: c.label ?? `${c.code} - ${c.name}`,
    }));

    const termOptions = (paymentTerms ?? []).map((p) => ({
        value: p.value ?? p.id,
        label: p.label ?? p.term_name,
    }));

    return (
        <AppLayout title={isEdit ? 'Edit Supplier' : 'Create Supplier'}>
            <Head title={isEdit ? 'Edit Supplier' : 'Create Supplier'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="CRM" subTitle={isEdit ? 'Edit Supplier' : 'Create Supplier'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Suppliers', href: route('crm.suppliers.index') },
                    ]} />
                    <Link href={route('crm.suppliers.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <UserPlus className="w-5 h-5 text-blue-600" /> Basic Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Supplier Code" name="supplier_code" value={data.supplier_code} onChange={v => setData('supplier_code', v.toUpperCase())} error={errors.supplier_code} required placeholder="e.g., SUP-00001" />
                                    <FormInput label="Supplier Type" name="supplier_type" type="select" value={data.supplier_type} onChange={v => setData('supplier_type', v)} error={errors.supplier_type} options={SUPPLIER_TYPES} required />
                                    <FormInput label="Company Name" name="company_name" value={data.company_name} onChange={v => setData('company_name', v)} error={errors.company_name} required placeholder="e.g., Global Freight Pvt Ltd" />
                                    <FormInput label="Contact Person" name="contact_person" value={data.contact_person} onChange={v => setData('contact_person', v)} error={errors.contact_person} placeholder="e.g., Sita Sharma" />
                                    <FormInput label="Email" name="email" type="email" value={data.email} onChange={v => setData('email', v)} error={errors.email} placeholder="info@company.com" />
                                    <FormInput label="Phone" name="phone" value={data.phone} onChange={v => setData('phone', v)} error={errors.phone} required placeholder="e.g., 98XXXXXXXX" />
                                    <FormInput label="Alternate Phone" name="alternate_phone" value={data.alternate_phone} onChange={v => setData('alternate_phone', v)} error={errors.alternate_phone} />
                                    <FormInput label="PAN Number" name="pan_number" value={data.pan_number} onChange={v => setData('pan_number', v)} error={errors.pan_number} />
                                    <FormInput label="VAT Number" name="vat_number" value={data.vat_number} onChange={v => setData('vat_number', v)} error={errors.vat_number} />
                                    <FormInput label="Address" name="address" value={data.address} onChange={v => setData('address', v)} error={errors.address} placeholder="Full address..." />
                                </div>
                            </div>

                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <Banknote className="w-5 h-5 text-emerald-600" /> Bank Details
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Bank Name" name="bank_name" value={data.bank_name} onChange={v => setData('bank_name', v)} error={errors.bank_name} placeholder="e.g., Nepal Investment Bank" />
                                    <FormInput label="Account Name" name="bank_account_name" value={data.bank_account_name} onChange={v => setData('bank_account_name', v)} error={errors.bank_account_name} placeholder="e.g., Global Freight Pvt Ltd" />
                                    <FormInput
                                        label={isEdit ? 'Account Number (leave blank to keep)' : 'Account Number'}
                                        name="bank_account_number_encrypted"
                                        type="password"
                                        value={data.bank_account_number_encrypted}
                                        onChange={v => setData('bank_account_number_encrypted', v)}
                                        error={errors.bank_account_number_encrypted}
                                        placeholder={isEdit ? 'Leave blank to keep current' : 'Enter account number'}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24">
                                <h2 className="text-lg font-semibold mb-5">Settings</h2>
                                <div className="space-y-4">
                                    <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={SUPPLIER_STATUS_OPTIONS} required />
                                    <FormInput label="Country" name="country_id" type="select" value={data.country_id} onChange={v => setData('country_id', v)} error={errors.country_id} options={countryOptions} />
                                    <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencyOptions} />
                                    <FormInput label="Payment Terms" name="payment_term_id" type="select" value={data.payment_term_id} onChange={v => setData('payment_term_id', v)} error={errors.payment_term_id} options={termOptions} />
                                    <FormInput label="Notes" name="notes" type="textarea" rows={3} value={data.notes} onChange={v => setData('notes', v)} error={errors.notes} />
                                </div>
                                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Supplier' : 'Create Supplier'}</>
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