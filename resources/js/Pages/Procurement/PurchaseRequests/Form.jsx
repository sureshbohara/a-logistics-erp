import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Plus, Trash2, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { formatNumber } from '@/Utils/date';

export default function PurchaseRequestForm({ purchaseRequest, branches = [], departments = [], currencies = [], jobs = [] }) {
    const isEdit = !!purchaseRequest;
    const initialItems = purchaseRequest?.items?.length > 0 
        ? purchaseRequest.items 
        : [{ item_name: '', description: '', quantity: 1, unit: 'pcs', estimated_unit_price: 0, estimated_total: 0 }];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: purchaseRequest?.branch_id ?? '',
        department_id: purchaseRequest?.department_id ?? '',
        job_id: purchaseRequest?.job_id ?? '',
        request_number: purchaseRequest?.request_number ?? '',
        request_date: purchaseRequest?.request_date ? String(purchaseRequest.request_date).slice(0, 10) : new Date().toISOString().split('T')[0],
        required_date: purchaseRequest?.required_date ? String(purchaseRequest.required_date).slice(0, 10) : '',
        priority: purchaseRequest?.priority ?? 'medium',
        purpose: purchaseRequest?.purpose ?? '',
        estimated_amount: purchaseRequest?.estimated_amount ?? 0,
        currency_id: purchaseRequest?.currency_id ?? (currencies[0]?.value || ''),
        status: purchaseRequest?.status ?? 'draft',
        remarks: purchaseRequest?.remarks ?? '',
        items: initialItems,
    });

    const addItem = () => {
        setData('items', [...data.items, { item_name: '', description: '', quantity: 1, unit: 'pcs', estimated_unit_price: 0, estimated_total: 0 }]);
    };

    const removeItem = (index) => {
        setData('items', data.items.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index][field] = value;
        
        if (field === 'quantity' || field === 'estimated_unit_price') {
            const qty = parseFloat(newItems[index].quantity) || 0;
            const price = parseFloat(newItems[index].estimated_unit_price) || 0;
            newItems[index].estimated_total = qty * price;
        }
        
   
        const total = newItems.reduce((sum, item) => sum + (parseFloat(item.estimated_total) || 0), 0);
        
        setData({ ...data, items: newItems, estimated_amount: total });
    };

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('procurement.purchase-requests.update', purchaseRequest.id) : route('procurement.purchase-requests.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit & Update Purchase Request' : 'Create New Purchase Request'}>
            <Head title={isEdit ? 'Edit & Update Purchase Request' : 'Create New Purchase Request'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb title="Procurement" subTitle={isEdit ? 'Edit & Update Request' : 'Create New Request'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Procurement', href: route('procurement.purchase-requests.index') },
                    ]} />

                    <Link href={route('procurement.purchase-requests.index')}>
                        <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                    </Link>
                </div>

                <form onSubmit={submit} className="space-y-6">
         
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4">Request Details</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormInput label="Request Number" name="request_number" value={data.request_number} onChange={v => setData('request_number', v.toUpperCase())} error={errors.request_number} placeholder="Auto-generated" />
                            <FormInput label="Department" name="department_id" type="select" value={data.department_id} onChange={v => setData('department_id', v)} error={errors.department_id} options={departments} required />
                            <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required />
                            <FormInput label="Job (Optional)" name="job_id" type="select" value={data.job_id} onChange={v => setData('job_id', v)} error={errors.job_id} options={[{ value: '', label: '— None —' }, ...jobs]} />
                            <FormInput label="Request Date" name="request_date" type="date" value={data.request_date} onChange={v => setData('request_date', v)} error={errors.request_date} required />
                            <FormInput label="Required Date" name="required_date" type="date" value={data.required_date} onChange={v => setData('required_date', v)} error={errors.required_date} />
                            <FormInput label="Priority" name="priority" type="select" value={data.priority} onChange={v => setData('priority', v)} error={errors.priority} options={[{value:'low',label:'Low'},{value:'medium',label:'Medium'},{value:'high',label:'High'},{value:'urgent',label:'Urgent'}]} required />
                            <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required />
                            <FormInput label="Purpose" name="purpose" type="text" value={data.purpose} onChange={v => setData('purpose', v)} error={errors.purpose} placeholder="Why is this purchase needed?" />
                        </div>

                        <div className="mt-4">
                            <FormInput 
                                label="Remarks" 
                                name="remarks" 
                                type="textarea" 
                                rows={2}
                                value={data.remarks} 
                                onChange={v => setData('remarks', v)} 
                                error={errors.remarks} 
                                placeholder="Any additional notes..." 
                            />
                        </div>
                                             
                    </div>

              
                    <div className="card p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold">Requested Items</h2>
                            <Button type="button" variant="secondary" size="sm" onClick={addItem}><Plus className="w-4 h-4 mr-1.5" /> Add Item</Button>
                        </div>
                        
                        <div className="space-y-3">
                            {data.items.map((item, index) => (
                                <div key={index} className="grid grid-cols-12 gap-3 items-end p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                    <div className="col-span-3">
                                        <FormInput label="Item Name" name={`item_name_${index}`} value={item.item_name} onChange={v => updateItem(index, 'item_name', v)} error={errors[`items.${index}.item_name`]} required placeholder="e.g., Laptop" />
                                    </div>
                                    <div className="col-span-3">
                                        <FormInput label="Description" name={`desc_${index}`} value={item.description} onChange={v => updateItem(index, 'description', v)} error={errors[`items.${index}.description`]} placeholder="Specs" />
                                    </div>
                                    <div className="col-span-2">
                                        <FormInput label="Qty" type="number" step="0.01" value={item.quantity} onChange={v => updateItem(index, 'quantity', v)} error={errors[`items.${index}.quantity`]} required />
                                    </div>
                                    <div className="col-span-1">
                                        <FormInput label="Unit" value={item.unit} onChange={v => updateItem(index, 'unit', v)} error={errors[`items.${index}.unit`]} placeholder="pcs" />
                                    </div>
                                    <div className="col-span-2">
                                        <FormInput label="Est. Price" type="number" step="0.01" value={item.estimated_unit_price} onChange={v => updateItem(index, 'estimated_unit_price', v)} error={errors[`items.${index}.estimated_unit_price`]} />
                                    </div>
                                    <div className="col-span-1 flex flex-col justify-end pb-2">
                                        <span className="text-xs text-gray-500 mb-1">Total</span>
                                        <span className="font-semibold text-sm">{formatNumber(item.estimated_total, 2)}</span>
                                    </div>
                                    <div className="col-span-12 flex justify-end">
                                        {data.items.length > 1 && (
                                            <button type="button" onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1">
                                                <Trash2 className="w-4 h-4" /> Remove
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        <div className="mt-4 flex justify-end">
                            <div className="text-right">
                                <span className="text-sm text-gray-500">Total Estimated Amount:</span>
                                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {currencies.find(c => c.value === data.currency_id)?.label || 'Currency'} {formatNumber(data.estimated_amount, 2)}
                                </div>
                            </div>
                        </div>
                    </div>

           
                    <div className="flex justify-end gap-3">
                        <Link href={route('procurement.purchase-requests.index')}>
                            <Button variant="secondary">Cancel</Button>
                        </Link>
                        <Button type="submit" variant="primary" isLoading={processing}>
                            {processing ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Request' : 'Create Request'}</>}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}