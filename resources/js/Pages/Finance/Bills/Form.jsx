import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Plus, Trash2, Save, ArrowLeft, Loader2, Receipt } from 'lucide-react';
import { formatNumber, formatDate } from '@/Utils/date';

const BILL_STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' }, { value: 'received', label: 'Received' },
    { value: 'partial', label: 'Partial' }, { value: 'paid', label: 'Paid' },
    { value: 'overdue', label: 'Overdue' }, { value: 'cancelled', label: 'Cancelled' }
];

export default function BillForm({ bill, suppliers = [], branches = [], currencies = [], jobs = [], chargeCodes = [], taxRates = [] }) {
    const isEdit = !!bill;
    const today = new Date().toISOString().split('T')[0];

    const initialItems = bill?.items?.length > 0
        ? bill.items.map(i => ({
            id: i.id, charge_code_id: i.charge_code_id ?? '', item_name: i.item_name ?? '',
            description: i.description ?? '', quantity: i.quantity ?? 1, unit: i.unit ?? 'job',
            unit_price: i.unit_price ?? 0, discount: i.discount ?? 0, tax_id: i.tax_id ?? '', tax_rate: i.tax_rate ?? 0,
        }))
        : [{ charge_code_id: '', item_name: '', description: '', quantity: 1, unit: 'job', unit_price: 0, discount: 0, tax_id: '', tax_rate: 0 }];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: bill?.branch_id ?? (branches[0]?.value ?? ''),
        bill_number: bill?.bill_number ?? '',
        supplier_bill_number: bill?.supplier_bill_number ?? '',
        supplier_id: bill?.supplier_id ?? '',
        job_id: bill?.job_id ?? '',

        bill_date: bill?.bill_date ? formatDate(bill.bill_date) : today,

        due_date: bill?.due_date ? formatDate(bill.due_date) : today,

        currency_id: bill?.currency_id ?? (currencies[0]?.value ?? ''),
        exchange_rate: bill?.exchange_rate ?? 1,
        status: bill?.status ?? 'draft',
        notes: bill?.notes ?? '',
        items: initialItems,
    });

    const addItem = () => {
        setData('items', [...data.items, {
            charge_code_id: '', item_name: '', description: '',
            quantity: 1, unit: 'job', unit_price: 0, discount: 0, tax_id: '', tax_rate: 0,
        }]);
    };

    const removeItem = (index) => {
        setData('items', data.items.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index] = { ...newItems[index], [field]: value };
        setData({ ...data, items: newItems });
    };

    const handleChargeSelect = (index, chargeId) => {
        const newItems = [...data.items];
        const selected = chargeCodes.find(c => String(c.id) === String(chargeId));
        newItems[index] = {
            ...newItems[index],
            charge_code_id: chargeId,
            item_name: selected?.charge_name || '',
            unit: 'job',
            unit_price: selected?.default_price || 0,
        };
        setData({ ...data, items: newItems });
    };

    const handleTaxChange = (index, taxId) => {
        const newItems = [...data.items];
        const selectedTax = taxRates.find(t => String(t.id) === String(taxId));
        newItems[index] = {
            ...newItems[index],
            tax_id: taxId,
            tax_rate: selectedTax?.rate || 0,
        };
        setData({ ...data, items: newItems });
    };

    const totals = data.items.reduce((acc, item) => {
        const qty = Number(item.quantity) || 0;
        const price = Number(item.unit_price) || 0;
        const discount = Number(item.discount) || 0;
        const taxRate = Number(item.tax_rate) || 0;
        const lineAmount = qty * price;
        const taxableAmount = Math.max(0, lineAmount - discount);
        const taxAmount = taxableAmount * (taxRate / 100);
        acc.subtotal += lineAmount;
        acc.discount += discount;
        acc.tax += taxAmount;
        acc.total += (taxableAmount + taxAmount);
        return acc;
    }, { subtotal: 0, discount: 0, tax: 0, total: 0 });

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
                    <Link href={route('finance.bills.index')}>
                        <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    {/* Single Card Container */}
                    <div className="card p-6 space-y-6">

                        {/* Section 1: Bill Details */}
                        <div>
                            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <Receipt className="w-5 h-5 text-blue-600" /> Bill Details
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormInput label="Bill Number" name="bill_number" value={data.bill_number} onChange={v => setData('bill_number', v.toUpperCase())} error={errors.bill_number} placeholder="Auto-generated" />
                                <FormInput label="Supplier Bill" name="supplier_bill_number" value={data.supplier_bill_number} onChange={v => setData('supplier_bill_number', v)} error={errors.supplier_bill_number} placeholder="Supplier's reference" />
                                <FormInput label="Supplier" name="supplier_id" type="select" value={data.supplier_id} onChange={v => setData('supplier_id', v)} error={errors.supplier_id} options={suppliers} required />
                                <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required />
                                <FormInput label="Job (Optional)" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={[{ value: '', label: '— None —' }, ...jobs]} />
                                <FormInput label="Bill Date" name="bill_date" type="date" value={data.bill_date} onChange={v => setData('bill_date', v)} error={errors.bill_date} required />
                                <FormInput label="Due Date" name="due_date" type="date" value={data.due_date} onChange={v => setData('due_date', v)} error={errors.due_date} />
                                <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required />
                                <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.0001" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} />
                                <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={BILL_STATUS_OPTIONS} required />
                            </div>
                        </div>

                  
                      

              
                        <div className="p-4 -mx-4 rounded-lg bg-blue-50/50 dark:bg-slate-800/50 border border-blue-100 dark:border-slate-700">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-semibold">Bill Items</h2>
                                <Button type="button" variant="secondary" size="sm" onClick={addItem}>
                                    <Plus className="w-4 h-4 mr-1.5" /> Add Item
                                </Button>
                            </div>

                            <div className="space-y-3">
                                {data.items.map((item, index) => (
                                    <div key={index} className="p-4 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 space-y-3">
                          
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                                            <div className="md:col-span-5">
                                                <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Charge Code</label>
                                                <select
                                                    value={item.charge_code_id}
                                                    onChange={(e) => handleChargeSelect(index, e.target.value)}
                                                    className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                                >
                                                    <option value="">Select Charge</option>
                                                    {chargeCodes.map(opt => (
                                                        <option key={opt.id} value={opt.id}>
                                                            {opt.charge_code} - {opt.charge_name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="md:col-span-6">
                                                <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Item Name *</label>
                                                <input
                                                    type="text"
                                                    value={item.item_name}
                                                    onChange={(e) => updateItem(index, 'item_name', e.target.value)}
                                                    className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                                    placeholder="Item description"
                                                />
                                                {errors[`items.${index}.item_name`] && (
                                                    <p className="text-xs text-red-500 mt-1">{errors[`items.${index}.item_name`]}</p>
                                                )}
                                            </div>
                                            <div className="md:col-span-1 flex items-end justify-end pb-2">
                                                {data.items.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(index)}
                                                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                        title="Remove"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        
                                        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                                            <div>
                                                <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Qty</label>
                                                <input
                                                    type="number" min="0.001" step="0.001"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                                    className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-right"
                                                />
                                            </div>
                                            <div>
                                                <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Unit</label>
                                                <input
                                                    type="text"
                                                    value={item.unit}
                                                    onChange={(e) => updateItem(index, 'unit', e.target.value)}
                                                    className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Unit Price</label>
                                                <input
                                                    type="number" min="0" step="0.01"
                                                    value={item.unit_price}
                                                    onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                                                    className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-right"
                                                />
                                            </div>
                                            <div>
                                                <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Discount</label>
                                                <input
                                                    type="number" min="0" step="0.01"
                                                    value={item.discount}
                                                    onChange={(e) => updateItem(index, 'discount', e.target.value)}
                                                    className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-right"
                                                />
                                            </div>
                                            <div>
                                                <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Tax</label>
                                                <select
                                                    value={item.tax_id}
                                                    onChange={(e) => handleTaxChange(index, e.target.value)}
                                                    className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                                >
                                                    <option value="">No Tax</option>
                                                    {taxRates.map(tax => (
                                                        <option key={tax.id} value={tax.id}>{tax.tax_name} ({tax.rate}%)</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="flex flex-col justify-end">
                                                <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">Line Total</label>
                                                <div className="h-10 flex items-center justify-end px-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                                                    <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                                                        {formatNumber(
                                                            Math.max(0, (Number(item.quantity) * Number(item.unit_price)) - Number(item.discount)) * (1 + Number(item.tax_rate) / 100),
                                                            2
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                     
                        <div>
                            <h2 className="text-lg font-semibold mb-4">Additional Info</h2>
                            <FormInput label="Notes" name="notes" type="textarea" rows={3} value={data.notes} onChange={v => setData('notes', v)} error={errors.notes} placeholder="Internal notes or payment instructions..." />
                        </div>

                  
                        <div className="border-t border-gray-200 dark:border-slate-700"></div>

                    
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                      
                            <div className="flex-1">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Subtotal</p>
                                        <p className="text-lg font-bold text-gray-900 dark:text-white">{formatNumber(totals.subtotal, 2)}</p>
                                    </div>
                                    {totals.discount > 0 && (
                                        <div>
                                            <p className="text-xs text-red-500 uppercase tracking-wide font-semibold">Discount</p>
                                            <p className="text-lg font-bold text-red-600 dark:text-red-400">- {formatNumber(totals.discount, 2)}</p>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Tax</p>
                                        <p className="text-lg font-bold text-gray-900 dark:text-white">{formatNumber(totals.tax, 2)}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-emerald-600 dark:text-emerald-400 uppercase tracking-wide font-semibold">Grand Total</p>
                                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatNumber(totals.total, 2)}</p>
                                    </div>
                                </div>
                            </div>

                      
                            <div className="flex gap-3">
                                <Link href={route('finance.bills.index')}>
                                    <Button variant="secondary">Cancel</Button>
                                </Link>
                                <Button type="submit" variant="primary" isLoading={processing}>
                                    {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Bill' : 'Create Bill'}</>}
                                </Button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}