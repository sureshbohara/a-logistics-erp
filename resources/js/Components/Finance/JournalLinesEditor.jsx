import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function JournalLinesEditor({ lines = [], onChange, errors = {}, accounts = [] }) {
    const addLine = () => {
        onChange([...lines, { account_id: '', description: '', debit: 0, credit: 0 }]);
    };

    const removeLine = (index) => {
        onChange(lines.filter((_, i) => i !== index));
    };

    const updateLine = (index, field, value) => {
        const updated = [...lines];
        updated[index] = { ...updated[index], [field]: value };
        if (field === 'debit' && value > 0) updated[index].credit = 0;
        if (field === 'credit' && value > 0) updated[index].debit = 0;
        onChange(updated);
    };

    const totals = lines.reduce((acc, line) => {
        acc.debit += Number(line.debit) || 0;
        acc.credit += Number(line.credit) || 0;
        return acc;
    }, { debit: 0, credit: 0 });

    const isBalanced = Math.abs(totals.debit - totals.credit) < 0.01 && totals.debit > 0;

    return (
        <div className="space-y-3">
            <div className="hidden md:grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 dark:text-gray-400 px-2">
                <div className="col-span-4">Account</div>
                <div className="col-span-4">Description</div>
                <div className="col-span-2 text-right">Debit</div>
                <div className="col-span-1 text-right">Credit</div>
                <div className="col-span-1"></div>
            </div>

            {lines.map((line, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-start p-2 rounded-lg bg-gray-50 dark:bg-slate-900/40 border border-gray-200 dark:border-slate-700">
                    <div className="col-span-12 md:col-span-3">
                        <select value={line.account_id} onChange={(e) => updateLine(i, 'account_id', e.target.value)} className="form-input text-sm w-full" required>
                            <option value="">— Select Account —</option>
                            {accounts.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                        </select>
                    </div>
                    <div className="col-span-12 md:col-span-4">
                        <input type="text" placeholder="Description" value={line.description} onChange={(e) => updateLine(i, 'description', e.target.value)} className="form-input text-sm w-full" />
                    </div>
                    <div className="col-span-6 md:col-span-2">
                        <input type="number" min="0" step="0.01" value={line.debit} onChange={(e) => updateLine(i, 'debit', e.target.value)} className="form-input text-sm w-full text-right" placeholder="0.00" />
                    </div>
                    <div className="col-span-4 md:col-span-2">
                        <input type="number" min="0" step="0.01" value={line.credit} onChange={(e) => updateLine(i, 'credit', e.target.value)} className="form-input text-sm w-full text-right" placeholder="0.00" />
                    </div>
                    <div className="col-span-2 md:col-span-1 flex justify-end pt-1">
                        <button type="button" onClick={() => removeLine(i)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            ))}

            <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-slate-700">
                <Button type="button" variant="secondary" size="sm" onClick={addLine}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Line
                </Button>
                <div className="flex gap-4 text-sm font-semibold">
                    <span className={isBalanced ? 'text-emerald-600' : 'text-red-600'}>
                        Total Debit: {totals.debit.toFixed(2)}
                    </span>
                    <span className={isBalanced ? 'text-emerald-600' : 'text-red-600'}>
                        Total Credit: {totals.credit.toFixed(2)}
                    </span>
                    {!isBalanced && lines.length > 0 && <span className="text-red-500 text-xs flex items-center">⚠️ Not Balanced</span>}
                </div>
            </div>
            {errors.lines && <p className="text-xs text-red-500 text-center">{errors.lines}</p>}
        </div>
    );
}