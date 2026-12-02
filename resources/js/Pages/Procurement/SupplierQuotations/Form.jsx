
import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Plus, Trash2, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { formatNumber } from '@/utils/date';

const emptyItem = () => ({
    item_name: '',
    description: '',
    quantity: 1,
    unit: 'pcs',
    unit_price: 0,
    discount: 0,
    tax_rate: 0,
    remarks: '',
});

const calculateItem = (item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unit_price) || 0;
    const discount = Number(item.discount) || 0;
    const taxRate = Number(item.tax_rate) || 0;

    const subtotal = quantity * unitPrice;
    const discountAmount = Math.min(Math.max(discount, 0), subtotal);
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = taxableAmount * taxRate / 100;

    return {
        subtotal,
        discount: discountAmount,
        tax_amount: Number(taxAmount.toFixed(2)),
        total_amount: Number((taxableAmount + taxAmount).toFixed(2)),
    };
};

export default function SupplierQuotationForm({
    supplierQuotation,
    suppliers = [],
    branches = [],
    currencies = [],
}) {
    const isEdit = Boolean(supplierQuotation);

    const initialItems = supplierQuotation?.items?.length
        ? supplierQuotation.items.map(item => ({
            id: item.id,
            item_name: item.item_name ?? '',
            description: item.description ?? '',
            quantity: item.quantity ?? 1,
            unit: item.unit ?? 'pcs',
            unit_price: item.unit_price ?? 0,
            discount: item.discount ?? 0,
            tax_rate: item.tax_rate ?? 0,
            remarks: item.remarks ?? '',
        }))
        : [emptyItem()];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: supplierQuotation?.branch_id ?? '',
        quotation_number: supplierQuotation?.quotation_number ?? '',
        supplier_id: supplierQuotation?.supplier_id ?? '',
        request_id: supplierQuotation?.request_id ?? '',
        job_id: supplierQuotation?.job_id ?? '',
        quotation_date: supplierQuotation?.quotation_date
            ? String(supplierQuotation.quotation_date).slice(0, 10)
            : new Date().toISOString().slice(0, 10),
        valid_until: supplierQuotation?.valid_until
            ? String(supplierQuotation.valid_until).slice(0, 10)
            : '',
        currency_id: supplierQuotation?.currency_id ?? currencies[0]?.value ?? '',
        exchange_rate: supplierQuotation?.exchange_rate ?? 1,
        delivery_terms: supplierQuotation?.delivery_terms ?? '',
        payment_terms: supplierQuotation?.payment_terms ?? '',
        delivery_days: supplierQuotation?.delivery_days ?? '',
        status: supplierQuotation?.status ?? 'draft',
        remarks: supplierQuotation?.remarks ?? '',
        items: initialItems,
    });

    // Add Item
    const addItem = () => {
        setData('items', [...data.items, emptyItem()]);
    };

    // Remove Item
    const removeItem = (index) => {
        if (data.items.length === 1) return;

        setData('items', data.items.filter((_, i) => i !== index));
    };

    // Update Item
    const updateItem = (index, field, value) => {
        const items = [...data.items];

        items[index] = {
            ...items[index],
            [field]: value,
        };

        setData('items', items);
    };

    // Calculate Totals
    const totals = data.items.reduce((result, item) => {
        const amount = calculateItem(item);

        result.subtotal += amount.subtotal;
        result.discount += amount.discount;
        result.tax += amount.tax_amount;
        result.grandTotal += amount.total_amount;

        return result;
    }, {
        subtotal: 0,
        discount: 0,
        tax: 0,
        grandTotal: 0,
    });

    // Submit Form
    const submit = (e) => {
        e.preventDefault();

        const payload = {
            ...data,
            items: data.items.map(item => ({
                ...item,
                quantity: Number(item.quantity),
                unit_price: Number(item.unit_price),
                discount: Number(item.discount) || 0,
                tax_rate: Number(item.tax_rate) || 0,
                ...calculateItem(item),
            })),
        };

        const options = { preserveScroll: true };

        if (isEdit) {
            put(
                route('procurement.supplier-quotations.update', supplierQuotation.id),
                payload,
                options
            );
        } else {
            post(
                route('procurement.supplier-quotations.store'),
                payload,
                options
            );
        }
    };

    const selectedCurrency = currencies.find(
        currency => String(currency.value) === String(data.currency_id)
    )?.label?.split(' - ')[0] || '';

    return (
        <AppLayout title={isEdit ? 'Edit Supplier Quotation' : 'New Supplier Quotation'}>
            <Head title={isEdit ? 'Edit Supplier Quotation' : 'New Supplier Quotation'} />

            <div className="space-y-3">

             
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Procurement"
                        subTitle={isEdit ? 'Edit Quotation' : 'New Quotation'}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            {
                                label: 'Procurement',
                                href: route('procurement.supplier-quotations.index'),
                            },
                        ]}
                    />

                    <Link href={route('procurement.supplier-quotations.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" />
                            Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit} className="space-y-6">

         
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4">
                            Quotation Details
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormInput label="Quotation Number" name="quotation_number" value={data.quotation_number} onChange={v => setData('quotation_number', v.toUpperCase())} error={errors.quotation_number} placeholder="Auto-generated" />

                            <FormInput label="Supplier" name="supplier_id" type="select" value={data.supplier_id} onChange={v => setData('supplier_id', v)} error={errors.supplier_id} options={suppliers} required />

                            <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} />

                            <FormInput label="Quotation Date" name="quotation_date" type="date" value={data.quotation_date} onChange={v => setData('quotation_date', v)} error={errors.quotation_date} required />

                            <FormInput label="Valid Until" name="valid_until" type="date" value={data.valid_until} onChange={v => setData('valid_until', v)} error={errors.valid_until} />

                            <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required />

                            <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.000001" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} />

                            <FormInput label="Delivery Days" name="delivery_days" type="number" value={data.delivery_days} onChange={v => setData('delivery_days', v)} error={errors.delivery_days} placeholder="e.g. 30" />

                            <FormInput label="Delivery Terms" name="delivery_terms" type="text" value={data.delivery_terms} onChange={v => setData('delivery_terms', v)} error={errors.delivery_terms} placeholder="e.g. FOB, CIF" />

                            <FormInput label="Payment Terms" name="payment_terms" type="text" value={data.payment_terms} onChange={v => setData('payment_terms', v)} error={errors.payment_terms} placeholder="e.g. Net 30" />

                            <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={[{ value: 'draft', label: 'Draft' }, { value: 'submitted', label: 'Submitted' }, { value: 'under_review', label: 'Under Review' }, { value: 'accepted', label: 'Accepted' }, { value: 'rejected', label: 'Rejected' }, { value: 'expired', label: 'Expired' }]} required />

                            <FormInput label="Remarks" name="remarks" type="text" value={data.remarks} onChange={v => setData('remarks', v)} error={errors.remarks} placeholder="Additional remarks" />
                        </div>
                    </div>

             
                    <div className="card p-6">
                        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                            <h2 className="text-lg font-semibold">
                                Quotation Items ({data.items.length})
                            </h2>

                            <Button type="button" variant="secondary" size="sm" onClick={addItem}>
                                <Plus className="w-4 h-4 mr-1.5" />
                                Add Item
                            </Button>
                        </div>

                        {errors.items && (
                            <p className="text-sm text-red-500 mb-4">
                                {errors.items}
                            </p>
                        )}

                        <div className="space-y-4">
                            {data.items.map((item, index) => (
                                <div
                                    key={item.id || index}
                                    className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700"
                                >
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="font-semibold text-sm">
                                            Item #{index + 1}
                                        </h3>

                                        {data.items.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeItem(index)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                        <FormInput label="Item Name" name={`items.${index}.item_name`} value={item.item_name} onChange={v => updateItem(index, 'item_name', v)} error={errors[`items.${index}.item_name`]} required />

                                        <FormInput label="Description" name={`items.${index}.description`} value={item.description} onChange={v => updateItem(index, 'description', v)} error={errors[`items.${index}.description`]} />

                                        <FormInput label="Quantity" name={`items.${index}.quantity`} type="number" step="0.001" value={item.quantity} onChange={v => updateItem(index, 'quantity', v)} error={errors[`items.${index}.quantity`]} required />

                                        <FormInput label="Unit" name={`items.${index}.unit`} value={item.unit} onChange={v => updateItem(index, 'unit', v)} error={errors[`items.${index}.unit`]} />

                                        <FormInput label="Unit Price" name={`items.${index}.unit_price`} type="number" step="0.01" value={item.unit_price} onChange={v => updateItem(index, 'unit_price', v)} error={errors[`items.${index}.unit_price`]} required />

                                        <FormInput label="Discount Amount" name={`items.${index}.discount`} type="number" step="0.01" value={item.discount} onChange={v => updateItem(index, 'discount', v)} error={errors[`items.${index}.discount`]} />

                                        <FormInput label="Tax (%)" name={`items.${index}.tax_rate`} type="number" step="0.01" value={item.tax_rate} onChange={v => updateItem(index, 'tax_rate', v)} error={errors[`items.${index}.tax_rate`]} />

                                        <div className="flex flex-col justify-center">
                                            <span className="text-xs text-gray-500">
                                                Line Total
                                            </span>
                                            <span className="font-bold text-blue-600 dark:text-blue-400">
                                                {formatNumber(calculateItem(item).total_amount, 2)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-3">
                                        <FormInput label="Item Remarks" name={`items.${index}.remarks`} value={item.remarks} onChange={v => updateItem(index, 'remarks', v)} error={errors[`items.${index}.remarks`]} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Grand Totals */}
                        <div className="mt-6 flex justify-end">
                            <div className="bg-gray-50 dark:bg-slate-800/50 p-5 rounded-lg border border-gray-200 dark:border-slate-700 space-y-3 min-w-full sm:min-w-[350px] sm:max-w-[400px]">
                                <div className="flex justify-between text-sm">
                                    <span>Subtotal:</span>
                                    <span className="font-medium">
                                        {formatNumber(totals.subtotal, 2)}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span>Discount:</span>
                                    <span className="font-medium text-red-500">
                                        - {formatNumber(totals.discount, 2)}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span>Tax:</span>
                                    <span className="font-medium">
                                        {formatNumber(totals.tax, 2)}
                                    </span>
                                </div>

                                <div className="border-t border-gray-300 dark:border-slate-600 pt-3 flex justify-between font-bold text-lg">
                                    <span>Grand Total:</span>
                                    <span className="text-blue-600 dark:text-blue-400">
                                        {selectedCurrency} {formatNumber(totals.grandTotal, 2)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap justify-end gap-3">
                        <Link href={route('procurement.supplier-quotations.index')}>
                            <Button variant="secondary">
                                Cancel
                            </Button>
                        </Link>

                        <Button type="submit" variant="primary" disabled={processing}>
                            {processing ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4 mr-2" />
                                    {isEdit ? 'Update Quotation' : 'Create Quotation'}
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
