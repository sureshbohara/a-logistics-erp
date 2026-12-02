import React, { useMemo, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { FileSpreadsheet, Save, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import ItemsEditor from './Partials/ItemsEditor';
import { QUOTATION_STATUS_OPTIONS, SHIPMENT_MODES } from '@/constants/options';

export default function CustomerQuotationForm({
    quotation = null,
    customers = [],
    leads = [],
    branches = [],
    currencies = [],
    paymentTerms = [],
    salesPeople = [],
    locations = [],
    chargeCodes = [],
    taxRates = [],
}) {
    const isEdit = !!quotation;
    const today = new Date().toISOString().split('T')[0];

    const initialItems = quotation?.items?.map(i => ({
        id: i.id,
        charge_code_id: i.charge_code_id ?? '',
        item_name: i.item_name ?? '',
        description: i.description ?? '',
        quantity: i.quantity ?? 1,
        unit: i.unit ?? 'job',
        unit_price: i.unit_price ?? 0,
        discount: i.discount ?? 0,
        tax_id: i.tax_id ?? '',
        tax_rate: i.tax_rate ?? 0,
    })) ?? [];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: quotation?.branch_id ?? '',
        quotation_number: quotation?.quotation_number ?? '',
        customer_id: quotation?.customer_id ?? '',
        lead_id: quotation?.lead_id ?? '',
        service_type: quotation?.service_type ?? '',
        shipment_mode: quotation?.shipment_mode ?? '',
        origin_location_id: quotation?.origin_location_id ?? '',
        destination_location_id: quotation?.destination_location_id ?? '',
        incoterm: quotation?.incoterm ?? '',
        cargo_description: quotation?.cargo_description ?? '',
        gross_weight: quotation?.gross_weight ?? '',
        volume_cbm: quotation?.volume_cbm ?? '',
        
        quotation_date: quotation?.quotation_date ? String(quotation.quotation_date).substring(0, 10) : today,
        valid_until: quotation?.valid_until ? String(quotation.valid_until).substring(0, 10) : '',
        
        currency_id: quotation?.currency_id ?? (currencies[0]?.id ?? ''),
        exchange_rate: quotation?.exchange_rate ?? 1,
        subtotal: quotation?.subtotal ?? 0,
        tax_amount: quotation?.tax_amount ?? 0,
        discount_amount: quotation?.discount_amount ?? 0,
        total_amount: quotation?.total_amount ?? 0,
        payment_term_id: quotation?.payment_term_id ?? '',
        sales_person_id: quotation?.sales_person_id ?? '',
        status: quotation?.status ?? 'draft',
        terms: quotation?.terms ?? '',
        remarks: quotation?.remarks ?? '',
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

    useEffect(() => {
        setData('subtotal', totals.subtotal);
        setData('tax_amount', totals.taxAmount);
        setData('discount_amount', totals.discountTotal);
        setData('total_amount', totals.total);
    }, [totals.subtotal, totals.taxAmount, totals.discountTotal, totals.total]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('crm.customer-quotations.update', quotation.id)
            : route('crm.customer-quotations.store');
        method(url, data, { preserveScroll: true }); 
    };

    const hasChargeCodes = chargeCodes.length > 0;
    const hasTaxRates = taxRates.length > 0;

    return (
        <AppLayout title={isEdit ? 'Edit Quotation' : 'New Quotation'}>
            <Head title={isEdit ? 'Edit Quotation' : 'New Quotation'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="CRM" subTitle={isEdit ? 'Edit Quotation' : 'New Quotation'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Quotations', href: route('crm.customer-quotations.index') },
                    ]} />
                    <Link href={route('crm.customer-quotations.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                {(!hasChargeCodes || !hasTaxRates) && (
                    <div className="card p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-amber-800 dark:text-amber-200">
                                <p className="font-medium">Master data missing!</p>
                                <p className="mt-1">
                                    {!hasChargeCodes && 'Charge Codes खाली छ। '}
                                    {!hasTaxRates && 'Tax Rates खाली छ। '}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            {/* Basic Info */}
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <FileSpreadsheet className="w-5 h-5 text-blue-600" /> Quotation Info
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Quotation Number" name="quotation_number" value={data.quotation_number} onChange={v => setData('quotation_number', v.toUpperCase())} error={errors.quotation_number} placeholder="Auto-generated if blank" />
                                    <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={QUOTATION_STATUS_OPTIONS} required />
                                    <FormInput label="Customer" name="customer_id" type="select" value={data.customer_id} onChange={v => setData('customer_id', v)} error={errors.customer_id} options={customers.map(c => ({ value: c.id, label: c.company_name || c.contact_person || c.customer_code }))} />
                                    <FormInput label="Lead (optional)" name="lead_id" type="select" value={data.lead_id} onChange={v => setData('lead_id', v)} error={errors.lead_id} options={leads.map(l => ({ value: l.id, label: l.company_name ? `${l.name} (${l.company_name})` : l.name }))} />
                                    <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches.map(b => ({ value: b.id, label: b.branch_name }))} />
                                    <FormInput label="Sales Person" name="sales_person_id" type="select" value={data.sales_person_id} onChange={v => setData('sales_person_id', v)} error={errors.sales_person_id} options={salesPeople.map(s => ({ value: s.id, label: `${s.first_name} ${s.last_name}` }))} />
                                </div>
                            </div>

                       
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Service & Route</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Service Type" name="service_type" value={data.service_type} onChange={v => setData('service_type', v)} error={errors.service_type} required placeholder="e.g., air freight, customs" />
                                    <FormInput label="Shipment Mode" name="shipment_mode" type="select" value={data.shipment_mode} onChange={v => setData('shipment_mode', v)} error={errors.shipment_mode} options={SHIPMENT_MODES} />
                                    <FormInput label="Origin Location" name="origin_location_id" type="select" value={data.origin_location_id} onChange={v => setData('origin_location_id', v)} error={errors.origin_location_id} options={locations.map(l => ({ value: l.id, label: `${l.location_code} - ${l.location_name}` }))} />
                                    <FormInput label="Destination Location" name="destination_location_id" type="select" value={data.destination_location_id} onChange={v => setData('destination_location_id', v)} error={errors.destination_location_id} options={locations.map(l => ({ value: l.id, label: `${l.location_code} - ${l.location_name}` }))} />
                                    <FormInput label="Incoterm" name="incoterm" value={data.incoterm} onChange={v => setData('incoterm', v)} error={errors.incoterm} placeholder="e.g., FOB, CIF, EXW" />
                                    <FormInput label="Gross Weight (kg)" name="gross_weight" type="number" value={data.gross_weight} onChange={v => setData('gross_weight', v)} error={errors.gross_weight} />
                                    <FormInput label="Volume (CBM)" name="volume_cbm" type="number" value={data.volume_cbm} onChange={v => setData('volume_cbm', v)} error={errors.volume_cbm} />
                                    <FormInput label="Cargo Description" name="cargo_description" value={data.cargo_description} onChange={v => setData('cargo_description', v)} error={errors.cargo_description} placeholder="Brief description of goods" />
                                </div>
                            </div>

                      
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5">Line Items</h2>
                                <ItemsEditor items={data.items} onChange={(items) => setData('items', items)} errors={errors} chargeCodes={chargeCodes} taxRates={taxRates} />
                                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <div className="ml-auto max-w-sm space-y-2">
                                        <div className="flex justify-between text-sm"><span className="text-gray-600 dark:text-gray-400">Subtotal:</span><span className="font-medium">{totals.subtotal}</span></div>
                                        <div className="flex justify-between text-sm"><span className="text-gray-600 dark:text-gray-400">Discount:</span><span className="font-medium text-red-600">-{totals.discountTotal}</span></div>
                                        <div className="flex justify-between text-sm"><span className="text-gray-600 dark:text-gray-400">Tax:</span><span className="font-medium">{totals.taxAmount}</span></div>
                                        <div className="flex justify-between text-lg pt-2 border-t border-gray-300 dark:border-slate-600"><span className="font-semibold">Total:</span><span className="font-bold text-emerald-600">{totals.total}</span></div>
                                    </div>
                                </div>
                            </div>
                        </div>

              
                        <div className="lg:col-span-1 space-y-6">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4">Settings</h2>
                                <FormInput label="Quotation Date" name="quotation_date" type="date" value={data.quotation_date} onChange={v => setData('quotation_date', v)} error={errors.quotation_date} required />
                                <FormInput label="Valid Until" name="valid_until" type="date" value={data.valid_until} onChange={v => setData('valid_until', v)} error={errors.valid_until} min={data.quotation_date} />
                                <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))} required />
                                <FormInput label="Exchange Rate" name="exchange_rate" type="number" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} placeholder="e.g., 1" min="0" step="0.000001" />
                                <FormInput label="Payment Terms" name="payment_term_id" type="select" value={data.payment_term_id} onChange={v => setData('payment_term_id', v)} error={errors.payment_term_id} options={paymentTerms.map(p => ({ value: p.id, label: p.term_name }))} />
                                <FormInput label="Terms" name="terms" type="textarea" rows={3} value={data.terms} onChange={v => setData('terms', v)} error={errors.terms} placeholder="Quotation terms and conditions..." />
                                <FormInput label="Remarks" name="remarks" type="textarea" rows={2} value={data.remarks} onChange={v => setData('remarks', v)} error={errors.remarks} placeholder="Internal remarks..." />
                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Quotation' : 'Create Quotation'}</>}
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