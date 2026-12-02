import React, { useMemo } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { FileText, Save, ArrowLeft, Loader2 } from 'lucide-react';
import JournalLinesEditor from '@/Components/Finance/JournalLinesEditor';
import { formatDate } from '@/utils/date';

const JE_STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' }, 
    { value: 'posted', label: 'Posted' }, 
    { value: 'reversed', label: 'Reversed' }
];

export default function JournalEntryForm({ journalEntry, branches = [], currencies = [], periods = [], accounts = [] }) {
    const isEdit = !!journalEntry;
    const today = new Date().toISOString().split('T')[0];

    const initialLines = journalEntry?.lines?.map(l => ({
        id: l.id, account_id: l.account_id, description: l.description, debit: l.debit, credit: l.credit
    })) ?? [{ account_id: '', description: '', debit: 0, credit: 0 }, { account_id: '', description: '', debit: 0, credit: 0 }];

    const { data, setData, post, put, processing, errors } = useForm({
        branch_id: journalEntry?.branch_id ?? (branches[0]?.value ?? ''),
        entry_number: journalEntry?.entry_number ?? '',
        accounting_period_id: journalEntry?.accounting_period_id ?? '',
        entry_date: journalEntry?.entry_date ? formatDate(journalEntry.entry_date) : today,
        currency_id: journalEntry?.currency_id ?? (currencies[0]?.value ?? ''),
        exchange_rate: journalEntry?.exchange_rate ?? 1,
        description: journalEntry?.description ?? '',
        status: journalEntry?.status ?? 'draft',
        lines: initialLines,
    });

    const totals = useMemo(() => {
        return data.lines.reduce((acc, line) => {
            acc.debit += Number(line.debit) || 0;
            acc.credit += Number(line.credit) || 0;
            return acc;
        }, { debit: 0, credit: 0 });
    }, [data.lines]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('finance.journal-entries.update', journalEntry.id) : route('finance.journal-entries.store');
        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Journal Entry' : 'New Journal Entry'}>
            <Head title={isEdit ? 'Edit Journal Entry' : 'New Journal Entry'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={isEdit ? 'Edit JE' : 'New JE'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Journal Entries', href: route('finance.journal-entries.index') },
                    ]} />
                    <Link href={route('finance.journal-entries.index')}>
                        <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
         
                        <div className="lg:col-span-2">
                            <div className="card p-6">
                                
                             
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-blue-600" /> Entry Info
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Entry Number" name="entry_number" value={data.entry_number} onChange={v => setData('entry_number', v.toUpperCase())} error={errors.entry_number} placeholder="Auto-generated" />
                                    <FormInput label="Entry Date" name="entry_date" type="date" value={data.entry_date} onChange={v => setData('entry_date', v)} error={errors.entry_date} required />
                                    <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branches} required />
                                    <FormInput label="Accounting Period" name="accounting_period_id" type="select" value={data.accounting_period_id} onChange={v => setData('accounting_period_id', v)} error={errors.accounting_period_id} options={periods} />
                                    <FormInput label="Currency" name="currency_id" type="select" value={data.currency_id} onChange={v => setData('currency_id', v)} error={errors.currency_id} options={currencies} required />
                                    <FormInput label="Exchange Rate" name="exchange_rate" type="number" step="0.0001" value={data.exchange_rate} onChange={v => setData('exchange_rate', v)} error={errors.exchange_rate} />
                                </div>
                                <div className="mt-4">
                                    <FormInput label="Description / Narration *" name="description" type="textarea" rows={2} value={data.description} onChange={v => setData('description', v)} error={errors.description} required placeholder="Brief description of this journal entry..." />
                                </div>

                       
                                <div className="border-t border-gray-200 dark:border-slate-700 my-4"></div>

                
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-blue-600" /> Journal Lines
                                </h2>
                                <JournalLinesEditor 
                                    lines={data.lines} 
                                    onChange={(lines) => setData('lines', lines)} 
                                    errors={errors} 
                                    accounts={accounts} 
                                />
                            </div>
                        </div>

                       
                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                                <h2 className="text-lg font-semibold mb-4">Summary</h2>
                                <div className="space-y-3 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                    <div className="flex justify-between text-sm">
                                        <span>Total Debit:</span>
                                        <span className="font-semibold">{totals.debit.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span>Total Credit:</span>
                                        <span className="font-semibold">{totals.credit.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm pt-2 border-t border-gray-300 dark:border-slate-600">
                                        <span>Difference:</span>
                                        <span className={`font-bold ${Math.abs(totals.debit - totals.credit) < 0.01 ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {Math.abs(totals.debit - totals.credit).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                                
                                <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={JE_STATUS_OPTIONS} required />
                                
                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</>
                                        ) : (
                                            <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update' : 'Create'}</>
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