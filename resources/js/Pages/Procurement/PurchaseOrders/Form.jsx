import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Plus, Trash2, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { formatNumber } from '@/Utils/date';

const PO_STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'pending_approval', label: 'Submit for Approval' }, 
    { value: 'approved', label: 'Approved' },
    { value: 'sent', label: 'Sent to Supplier' },
    { value: 'partial_received', label: 'Partial Received' },
    { value: 'received', label: 'Fully Received' },
    { value: 'cancelled', label: 'Cancelled' },
];

export default function PurchaseOrderForm({ purchaseOrder, branches = [], suppliers = [], currencies = [], jobs = [], requests = [] }) {
    const isEdit = !!purchaseOrder;
    const initialItems = purchaseOrder?.items?.length > 0 
        ? purchaseOrder.items 
        : [{ item_name: '', description: '', quantity: 1, unit: 'pcs', unit_price: 0, tax_rate: 0, total_amount: 0 }];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: purchaseOrder?.branch_id ?? '',
        po_number: purchaseOrder?.po_number ?? '',
        supplier_id: purchaseOrder?.supplier_id ?? '',
        request_id: purchaseOrder?.request_id ?? '',
        job_id: purchaseOrder?.job_id ?? '',
        order_date: purchaseOrder?.order_date ? String(purchaseOrder.order_date).slice(0, 10) : new Date().toISOString().split('T')[0],
        expected_delivery_date: purchaseOrder?.expected_delivery_date ? String(purchaseOrder.expected_delivery_date).slice(0, 10) : '',
        currency_id: purchaseOrder?.currency_id ?? (currencies[0]?.value || ''),
        exchange_rate: purchaseOrder?.exchange_rate ?? 1,
        payment_terms: purchaseOrder?.payment_terms ?? '',
        delivery_terms: purchaseOrder?.delivery_terms ?? '',
        delivery_address: purchaseOrder?.delivery_address ?? '',
        discount_amount: purchaseOrder?.discount_amount ?? 0,
        shipping_amount: purchaseOrder?.shipping_amount ?? 0,
        status: purchaseOrder?.status ?? 'draft', 
        items: initialItems,
    });

    const addItem = () => {
        setData('items', [...data.items, { item_name: '', description: '', quantity: 1, unit: 'pcs', unit_price: 0, tax_rate: 0, total_amount: 0 }]);
    };

    const removeItem = (index) => {
        setData('items', data.items.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index][field] = value;
        
        if (field === 'quantity' || field === 'unit_price' || field === 'tax_rate') {
            const qty = parseFloat(newItems[index].quantity) || 0;
            const price = parseFloat(newItems[index].unit_price) || 0;
            const taxRate = parseFloat(newItems[index].tax_rate) || 0;
            const lineSubtotal = qty * price;
            const lineTax = lineSubtotal * (taxRate / 100);
            newItems[index].total_amount = lineSubtotal + lineTax;
        }
        setData({ ...data, items: newItems });
    };

    const calculateGrandTotals = () => {
        let subtotal = 0;
        let totalTax = 0;
        data.items.forEach(item => {
            const qty = parseFloat(item.quantity) || 0;
            const price = parseFloat(item.unit_price) || 0;
            const taxRate = parseFloat(item.tax_rate) || 0;
            const lineSubtotal = qty * price;
            subtotal += lineSubtotal;
            totalTax += lineSubtotal * (taxRate / 100);
        });
        const discount = parseFloat(data.discount_amount) || 0;
        const shipping = parseFloat(data.shipping_amount) || 0;
        return { subtotal, totalTax, grandTotal: subtotal - discount + totalTax + shipping };
    };

    const totals = calculateGrandTotals();

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('procurement.purchase-orders.update', purchaseOrder.id) : route('procurement.purchase-orders.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit & Update Purchase Order' : 'Create New Purchase Order'}>
            <Head title={isEdit ? 'Edit & Update Purchase Order' : 'Create New Purchase Order'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle={isEdit ? 'Edit & Update PO' : 'Create New PO'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Purchase Orders', href: route('procurement.purchase-orders.index') },
                    ]} />
                    <Link href={route('procurement.purchase-orders.index')}>
                        <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                    </Link>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4">Order Details</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormInput label="PO Number" name="po_number" value={data.po_number} onChange={v => setData('po_number', v.toUpperCase())} error={errors.po_number} placeholder="Auto-generated" />
                            <FormInput label="Supplier" name="supplier_id" type="select" value={data.supplier_id} onChange={v => setData('supplier_id', v)} error={errors.supplier_id} options={suppliers} required />
                            <FormInput label="Linked PR (Optional)" name="request_id" type="select" value={data.request_id} onChange={v => setData('request_id', v)} error={errors.request_id} options={[{ value: '', label: '— None —' }, ...requests]} />
                            <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required />
                            <FormInput label="Job (Optional)" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={[{ value: '', label: '— None —' }, ...jobs]} />
                            <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required />
                            <FormInput label="Order Date" name="order_date" type="date" value={data.order_date} onChange={v => setData('order_date', v)} error={errors.order_date} required />
                            <FormInput label="Expected Delivery" name="expected_delivery_date" type="date" value={data.expected_delivery_date} onChange={v => setData('expected_delivery_date', v)} error={errors.expected_delivery_date} />
                            <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.0001" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} />
                            
                          
                           
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                             <FormInput 
                                label="Status" 
                                name="status" 
                                type="select" 
                                value={data.status} 
                                onChange={v => setData('status', v)} 
                                error={errors.status} 
                                options={PO_STATUS_OPTIONS} 
                                required 
                            />
                            <FormInput label="Payment Terms" name="payment_terms" value={data.payment_terms} onChange={v => setData('payment_terms', v)} error={errors.payment_terms} placeholder="e.g., Net 30" />
                            <FormInput label="Delivery Terms" name="delivery_terms" value={data.delivery_terms} onChange={v => setData('delivery_terms', v)} error={errors.delivery_terms} placeholder="e.g., FOB" />
                            <FormInput label="Delivery Address" name="delivery_address" value={data.delivery_address} onChange={v => setData('delivery_address', v)} error={errors.delivery_address} placeholder="Where to deliver" />
                        </div>
                    </div>

                    <div className="card p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold">Order Items</h2>
                            <Button type="button" variant="secondary" size="sm" onClick={addItem}><Plus className="w-4 h-4 mr-1.5" /> Add Item</Button>
                        </div>
                        
                        <div className="space-y-3">
                            {data.items.map((item, index) => (
                                <div key={index} className="grid grid-cols-12 gap-3 items-end p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                    <div className="col-span-3">
                                        <FormInput label="Item Name" name={`item_name_${index}`} value={item.item_name} onChange={v => updateItem(index, 'item_name', v)} error={errors[`items.${index}.item_name`]} required />
                                    </div>
                                    <div className="col-span-3">
                                        <FormInput label="Description" name={`desc_${index}`} value={item.description} onChange={v => updateItem(index, 'description', v)} error={errors[`items.${index}.description`]} />
                                    </div>
                                    <div className="col-span-1">
                                        <FormInput label="Qty" type="number" step="0.01" value={item.quantity} onChange={v => updateItem(index, 'quantity', v)} error={errors[`items.${index}.quantity`]} required />
                                    </div>
                                    <div className="col-span-1">
                                        <FormInput label="Unit" value={item.unit} onChange={v => updateItem(index, 'unit', v)} error={errors[`items.${index}.unit`]} />
                                    </div>
                                    <div className="col-span-1">
                                        <FormInput label="Price" type="number" step="0.01" value={item.unit_price} onChange={v => updateItem(index, 'unit_price', v)} error={errors[`items.${index}.unit_price`]} required />
                                    </div>
                                    <div className="col-span-1">
                                        <FormInput label="Tax %" type="number" step="0.01" value={item.tax_rate} onChange={v => updateItem(index, 'tax_rate', v)} error={errors[`items.${index}.tax_rate`]} />
                                    </div>
                                    <div className="col-span-1 flex flex-col justify-end pb-2">
                                        <span className="text-xs text-gray-500 mb-1">Total</span>
                                        <span className="font-semibold text-sm">{formatNumber(item.total_amount, 2)}</span>
                                    </div>
                                    <div className="col-span-1 flex justify-end pb-2">
                                        {data.items.length > 1 && (
                                            <button type="button" onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <FormInput label="Discount Amount" name="discount_amount" type="number" step="0.01" value={data.discount_amount} onChange={v => setData('discount_amount', v)} error={errors.discount_amount} />
                                <FormInput label="Shipping Amount" name="shipping_amount" type="number" step="0.01" value={data.shipping_amount} onChange={v => setData('shipping_amount', v)} error={errors.shipping_amount} />
                            </div>
                            <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-lg border border-gray-200 dark:border-slate-700 space-y-2">
                                <div className="flex justify-between text-sm"><span>Subtotal:</span><span>{formatNumber(totals.subtotal, 2)}</span></div>
                                <div className="flex justify-between text-sm"><span>Tax:</span><span>{formatNumber(totals.totalTax, 2)}</span></div>
                                <div className="flex justify-between text-sm"><span>Discount:</span><span>- {formatNumber(data.discount_amount, 2)}</span></div>
                                <div className="flex justify-between text-sm"><span>Shipping:</span><span>+ {formatNumber(data.shipping_amount, 2)}</span></div>
                                <div className="border-t border-gray-300 dark:border-slate-600 pt-2 flex justify-between font-bold text-lg">
                                    <span>Total:</span>
                                    <span className="text-blue-600 dark:text-blue-400">{currencies.find(c => c.value === data.currency_id)?.label || 'Currency'} {formatNumber(totals.grandTotal, 2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3">
                        <Link href={route('procurement.purchase-orders.index')}><Button variant="secondary">Cancel</Button></Link>
                        <Button type="submit" variant="primary" isLoading={processing}>
                            {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update PO' : 'Create PO'}</>}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}