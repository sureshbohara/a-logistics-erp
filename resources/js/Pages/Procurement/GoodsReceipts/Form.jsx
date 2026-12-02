import React, { useEffect, useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Package, Save, ArrowLeft, Loader2, PackageCheck } from 'lucide-react';
import { formatNumber } from '@/Utils/date';
import axios from 'axios';

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'cancelled', label: 'Cancelled' },
];

export default function GoodsReceiptForm({ goodsReceipt, purchaseOrders = [], branches = [] }) {
    const isEdit = !!goodsReceipt;
    const [poItems, setPoItems] = useState([]);
    const [loadingPO, setLoadingPO] = useState(false);


    const initialItems = goodsReceipt?.items?.length > 0
        ? goodsReceipt.items.map(it => ({
            purchase_order_item_id: it.purchase_order_item_id,
            ordered_quantity: it.ordered_quantity || 0, 
            received_quantity: it.received_quantity,
            accepted_quantity: it.accepted_quantity || 0,
            rejected_quantity: it.rejected_quantity || 0,
            batch_number: it.batch_number || '',
            expiry_date: it.expiry_date ? String(it.expiry_date).slice(0, 10) : '',
            remarks: it.remarks || '',
        }))
        : [];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: goodsReceipt?.branch_id ?? '',
        receipt_number: goodsReceipt?.receipt_number ?? '',
        purchase_order_id: goodsReceipt?.purchase_order_id ?? '',
        receipt_date: goodsReceipt?.receipt_date ? String(goodsReceipt.receipt_date).slice(0, 10) : new Date().toISOString().split('T')[0],
        delivery_note_number: goodsReceipt?.delivery_note_number ?? '',
        supplier_invoice_number: goodsReceipt?.supplier_invoice_number ?? '',
        remarks: goodsReceipt?.remarks ?? '',
        status: goodsReceipt?.status ?? 'draft',
        items: initialItems,
    });

    useEffect(() => {
        if (!data.purchase_order_id) {
            setPoItems([]);
            setData('items', []);
            return;
        }

        const fetchPOItems = async () => {
            setLoadingPO(true);
            try {
                const response = await axios.get(route('procurement.purchase-orders.items', data.purchase_order_id));
                const fetchedItems = response.data.items || [];
                setPoItems(fetchedItems);
                
                if (isEdit && initialItems.length > 0) {
                    const mergedItems = fetchedItems.map(poItem => {
                        const existing = initialItems.find(i => i.purchase_order_item_id === poItem.id);
                        if (existing) {
                            return { 
                                ...existing, 
                                poItem,
                                ordered_quantity: existing.ordered_quantity || poItem.quantity 
                            };
                        }
                        return {
                            purchase_order_item_id: poItem.id,
                            ordered_quantity: poItem.quantity, 
                            received_quantity: 0,
                            accepted_quantity: 0,
                            rejected_quantity: 0,
                            batch_number: '',
                            expiry_date: '',
                            remarks: '',
                            poItem,
                        };
                    });
                    setData('items', mergedItems);
                } else {
                    setData('items', fetchedItems.map(poItem => ({
                        purchase_order_item_id: poItem.id,
                        ordered_quantity: poItem.quantity, 
                        received_quantity: 0,
                        accepted_quantity: 0,
                        rejected_quantity: 0,
                        batch_number: '',
                        expiry_date: '',
                        remarks: '',
                        poItem,
                    })));
                }
            } catch (error) {
                console.error("Error fetching PO items:", error);
                setData('items', []);
            } finally {
                setLoadingPO(false);
            }
        };

        fetchPOItems();
    }, [data.purchase_order_id]);

    const updateItem = (index, field, value) => {
        const items = [...data.items];
        items[index] = { ...items[index], [field]: value };
        setData('items', items);
    };

    const submit = (e) => {
        e.preventDefault();
        const cleanItems = data.items.map(({ poItem, ...rest }) => rest);
        const url = isEdit ? route('procurement.goods-receipts.update', goodsReceipt.id) : route('procurement.goods-receipts.store');
        (isEdit ? put : post)(url, { ...data, items: cleanItems }, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit & Update Goods Receipt' : 'Create New Goods Receipt'}>
            <Head title={isEdit ? 'Edit & Update Goods Receipt' : 'Create New Goods Receipt'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle={isEdit ? 'Edit & Update Goods Receipt' : 'Create New Goods Receipt'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Procurement', href: route('procurement.goods-receipts.index') },
                    ]} />
                    <Link href={route('procurement.goods-receipts.index')}>
                        <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <PackageCheck className="w-5 h-5 text-emerald-600" /> Receipt Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Receipt Number" name="receipt_number" value={data.receipt_number} onChange={v => setData('receipt_number', v.toUpperCase())} error={errors.receipt_number} placeholder="Auto-generated" />
                                    <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required />
                                    <FormInput label="Purchase Order" name="purchase_order_id" type="select" value={data.purchase_order_id} onChange={v => setData('purchase_order_id', v)} error={errors.purchase_order_id} options={purchaseOrders} required />
                                    <FormInput label="Receipt Date" name="receipt_date" type="date" value={data.receipt_date} onChange={v => setData('receipt_date', v)} error={errors.receipt_date} required />
                                    <FormInput label="Delivery Note #" name="delivery_note_number" value={data.delivery_note_number} onChange={v => setData('delivery_note_number', v)} error={errors.delivery_note_number} placeholder="Supplier's delivery note" />
                                    <FormInput label="Supplier Invoice #" name="supplier_invoice_number" value={data.supplier_invoice_number} onChange={v => setData('supplier_invoice_number', v)} error={errors.supplier_invoice_number} placeholder="Supplier's invoice number" />
                                </div>
                            </div>

                            <div className="card p-6">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-lg font-semibold flex items-center gap-2">
                                        <Package className="w-5 h-5 text-emerald-600" /> Received Items
                                    </h2>
                                    {loadingPO && <Loader2 className="w-4 h-4 animate-spin text-blue-600" />}
                                </div>

                                {!data.purchase_order_id ? (
                                    <div className="text-center py-8 text-gray-500">
                                        <Package className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                        <p className="text-sm">Select a Purchase Order to load items</p>
                                    </div>
                                ) : data.items.length === 0 && !loadingPO ? (
                                    <div className="text-center py-8 text-gray-500">
                                        <p className="text-sm">No items found in this PO</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {data.items.map((item, index) => (
                                            <div key={index} className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div>
                                                        <h4 className="font-semibold text-gray-900 dark:text-white">{item.poItem?.item_name}</h4>
                                                        {item.poItem?.description && <p className="text-xs text-gray-500 mt-0.5">{item.poItem.description}</p>}
                                                    </div>
                                                    <div className="text-right text-xs">
                                                        <div className="text-gray-500">Ordered: <span className="font-semibold">{formatNumber(item.poItem?.quantity, 2)} {item.poItem?.unit}</span></div>
                                                        <div className="text-gray-500">Already Received: <span className="font-semibold text-blue-600">{formatNumber(item.poItem?.received_quantity, 2)}</span></div>
                                                        <div className="text-gray-500">Pending: <span className="font-semibold text-amber-600">{formatNumber(item.poItem?.pending_quantity, 2)}</span></div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                    <FormInput label="Received Qty" type="number" step="0.01" value={item.received_quantity} onChange={v => updateItem(index, 'received_quantity', v)} error={errors[`items.${index}.received_quantity`]} required />
                                                    <FormInput label="Accepted Qty" type="number" step="0.01" value={item.accepted_quantity} onChange={v => updateItem(index, 'accepted_quantity', v)} error={errors[`items.${index}.accepted_quantity`]} />
                                                    <FormInput label="Rejected Qty" type="number" step="0.01" value={item.rejected_quantity} onChange={v => updateItem(index, 'rejected_quantity', v)} error={errors[`items.${index}.rejected_quantity`]} />
                                                    <FormInput label="Batch Number" value={item.batch_number} onChange={v => updateItem(index, 'batch_number', v)} error={errors[`items.${index}.batch_number`]} placeholder="BATCH-001" />
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                                                    <FormInput label="Expiry Date" type="date" value={item.expiry_date} onChange={v => updateItem(index, 'expiry_date', v)} error={errors[`items.${index}.expiry_date`]} />
                                                    <FormInput label="Remarks" value={item.remarks} onChange={v => updateItem(index, 'remarks', v)} error={errors[`items.${index}.remarks`]} placeholder="Any notes..." />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4">Status & Remarks</h2>
                                <FormInput label="Status *" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={STATUS_OPTIONS} required />
                                <FormInput label="Remarks" name="remarks" type="textarea" rows={5} value={data.remarks} onChange={v => setData('remarks', v)} error={errors.remarks} placeholder="Additional notes..." />
                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Receipt' : 'Create Receipt'}</>}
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