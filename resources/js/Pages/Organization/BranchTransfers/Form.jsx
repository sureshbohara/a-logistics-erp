import React, { useState, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { ArrowLeftRight, Save, ArrowLeft, Loader2, Plus, Trash2, Package } from 'lucide-react';

import { TRANSFER_TYPES } from '@/constants/options';
import { formatDate } from '@/utils/date';
export default function BranchTransferForm({ transfer, branches }) {
    const isEdit = !!transfer;

    const { data, setData, post, put, processing, errors } = useForm({
        from_branch_id: transfer?.from_branch_id ?? '',
        to_branch_id: transfer?.to_branch_id ?? '',
        transfer_type: transfer?.transfer_type ?? 'employee',
        transfer_date: transfer?.transfer_date ? formatDate(transfer.transfer_date) : new Date().toISOString().split('T')[0],
        expected_arrival_date: transfer?.expected_arrival_date ? formatDate(transfer.expected_arrival_date) : '',
        remarks: transfer?.remarks ?? '',
        items: transfer?.items ?? [{ item_type: 'employee', item_name: '', quantity: 1, unit: 'pcs', unit_value: 0, total_value: 0, remarks: '' }],
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('organization.branch-transfers.update', transfer.id) : route('organization.branch-transfers.store');
        method(url, { preserveScroll: true });
    };

    const addItem = () => {
        setData('items', [
            ...data.items,
            { item_type: data.transfer_type || 'employee', item_name: '', quantity: 1, unit: 'pcs', unit_value: 0, total_value: 0, remarks: '' }
        ]);
    };

    const removeItem = (index) => {
        const newItems = [...data.items];
        newItems.splice(index, 1);
        setData('items', newItems);
    };

    const updateItem = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index][field] = value;
        
        if (field === 'quantity' || field === 'unit_value') {
            newItems[index].total_value = (newItems[index].quantity || 0) * (newItems[index].unit_value || 0);
        }
        
        setData('items', newItems);
    };

    const branchOptions = branches?.map(b => ({ value: b.id, label: b.branch_name })) || [];


    const grandTotal = data.items.reduce((sum, item) => sum + (Number(item.total_value) || 0), 0);

    return (
        <AppLayout title={isEdit ? 'Edit Transfer' : 'Create Branch Transfer'}>
            <Head title={isEdit ? 'Edit Transfer' : 'Create Branch Transfer'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Dashboard" subTitle={isEdit ? 'Edit Branch Transfer' : 'Create Branch Transfer'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Organization & HR', href: route('organization.branch-transfers.index') }
                    ]} />
                    <Link href={route('organization.branch-transfers.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                     
                        <div className="lg:col-span-2">
                            <div className="card p-6">
                                
                           
                                <div className="mb-6">
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-3">
                                        <ArrowLeftRight className="w-5 h-5 text-emerald-600" /> Transfer Details
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput 
                                            label="From Branch" name="from_branch_id" type="select" 
                                            value={data.from_branch_id} onChange={v => setData('from_branch_id', v)} 
                                            error={errors.from_branch_id} options={branchOptions} required 
                                            placeholder="Select source branch"
                                        />
                                        <FormInput 
                                            label="To Branch" name="to_branch_id" type="select" 
                                            value={data.to_branch_id} onChange={v => setData('to_branch_id', v)} 
                                            error={errors.to_branch_id} options={branchOptions} required 
                                            placeholder="Select destination branch"
                                        />
                                        <FormInput 
                                            label="Transfer Type" name="transfer_type" type="select" 
                                            value={data.transfer_type} onChange={v => setData('transfer_type', v)} 
                                            error={errors.transfer_type} options={TRANSFER_TYPES} required 
                                        />
                                        <FormInput 
                                            label="Transfer Date" name="transfer_date" type="date" 
                                            value={data.transfer_date} onChange={v => setData('transfer_date', v)} 
                                            error={errors.transfer_date} required 
                                        />
                                        <FormInput 
                                            label="Expected Arrival" name="expected_arrival_date" type="date" 
                                            value={data.expected_arrival_date} onChange={v => setData('expected_arrival_date', v)} 
                                            error={errors.expected_arrival_date} 
                                        />
                                        <FormInput 
                                            label="Remarks" name="remarks" type="text"
                                            value={data.remarks} onChange={v => setData('remarks', v)} 
                                            error={errors.remarks} 
                                            placeholder="Reason for transfer..." 
                                        />
                                    </div>
                                </div>

                             
                                <div className="relative my-6">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-gray-200 dark:border-slate-700"></div>
                                    </div>
                                    <div className="relative flex justify-center">
                                        <span className="px-3 bg-white dark:bg-slate-800 text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                            <Package className="w-4 h-4" /> Items to Transfer
                                        </span>
                                    </div>
                                </div>

                            
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Add items (employees, assets, or stock) to transfer.
                                        </p>
                                        <Button type="button" variant="secondary" size="sm" onClick={addItem}>
                                            <Plus className="w-4 h-4 mr-1" /> Add Item
                                        </Button>
                                    </div>
                                    
                                    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                                        <table className="w-full text-sm">
                                           
                                            <thead className="bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100 dark:from-slate-700/60 dark:via-slate-800/40 dark:to-slate-700/60 border-b border-slate-200 dark:border-slate-600">
                                                <tr>
                                                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Type</th>
                                                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Name / Description</th>
                                                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider w-20">Qty</th>
                                                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider w-20">Unit</th>
                                                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider w-24">Value</th>
                                                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider w-24">Total</th>
                                                    <th className="px-3 py-2.5 w-10"></th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                                                {data.items.map((item, index) => (
                                                
                                                    <tr key={index} className={`${index % 2 === 0 ? 'bg-white dark:bg-slate-800/30' : 'bg-slate-50/50 dark:bg-slate-800/50'} hover:bg-emerald-50/30 dark:hover:bg-emerald-900/10 transition-colors`}>
                                                        <td className="px-3 py-2">
                                                            <select 
                                                                value={item.item_type} 
                                                                onChange={(e) => updateItem(index, 'item_type', e.target.value)} 
                                                                className="inputClass text-xs py-1.5"
                                                            >
                                                                {TRANSFER_TYPES.map(t => (
                                                                    <option key={t.value} value={t.value}>{t.label}</option>
                                                                ))}
                                                            </select>
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <input 
                                                                type="text" 
                                                                value={item.item_name} 
                                                                onChange={(e) => updateItem(index, 'item_name', e.target.value)} 
                                                                placeholder="Item name" 
                                                                className="inputClass text-xs py-1.5" 
                                                            />
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <input 
                                                                type="number" 
                                                                value={item.quantity} 
                                                                onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))} 
                                                                className="inputClass text-xs py-1.5" 
                                                                min="1" 
                                                            />
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <input 
                                                                type="text" 
                                                                value={item.unit} 
                                                                onChange={(e) => updateItem(index, 'unit', e.target.value)} 
                                                                className="inputClass text-xs py-1.5" 
                                                                placeholder="pcs" 
                                                            />
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <input 
                                                                type="number" 
                                                                step="0.01" 
                                                                value={item.unit_value} 
                                                                onChange={(e) => updateItem(index, 'unit_value', Number(e.target.value))} 
                                                                className="inputClass text-xs py-1.5" 
                                                                placeholder="0.00" 
                                                            />
                                                        </td>
                                                        <td className="px-3 py-2 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                            {Number(item.total_value).toFixed(2)}
                                                        </td>
                                                        <td className="px-3 py-2 text-center">
                                                            {data.items.length > 1 && (
                                                                <button 
                                                                    type="button" 
                                                                    onClick={() => removeItem(index)} 
                                                                    className="text-red-500 hover:text-red-700 transition-colors p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                                                    title="Remove item"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                           
                                            <tfoot className="bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-700/60 dark:to-slate-800/40 border-t-2 border-slate-300 dark:border-slate-600">
                                                <tr>
                                                    <td colSpan="5" className="px-3 py-2.5 text-right text-sm font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                                                        Grand Total
                                                    </td>
                                                    <td className="px-3 py-2.5 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                                                        {grandTotal.toFixed(2)}
                                                    </td>
                                                    <td></td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                </div>

                            </div>
                        </div>

                     
                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-24">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5">Actions</h2>
                                <div className="flex flex-col gap-3">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Transfer' : 'Create Transfer'}</>
                                        )}
                                    </Button>
                                    <Link href={route('organization.branch-transfers.index')}>
                                        <Button variant="secondary" className="w-full">Cancel</Button>
                                    </Link>
                                </div>
                                
                                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                    <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                                        <strong>Note:</strong> Once created, the transfer will be in <span className="font-semibold">"Draft"</span> status. You can edit it until it is submitted for approval.
                                    </p>
                                </div>

                           
                                <div className="mt-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                                    <p className="text-xs text-emerald-700 dark:text-emerald-300 mb-1 font-medium">Live Summary</p>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-emerald-600 dark:text-emerald-400">Total Items:</span>
                                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">{data.items.length}</span>
                                    </div>
                                    <div className="flex justify-between items-center mt-1">
                                        <span className="text-xs text-emerald-600 dark:text-emerald-400">Grand Total:</span>
                                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">{grandTotal.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </form>
            </div>
        </AppLayout>
    );
}