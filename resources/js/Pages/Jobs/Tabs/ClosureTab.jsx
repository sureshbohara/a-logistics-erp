import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { Lock, CheckCircle, Save, Calendar, TrendingUp, Wallet } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const formatDate = (date) => (date ? String(date).substring(0, 10) : new Date().toISOString().split('T')[0]);

const getUserName = (user) => {
    if (!user) return 'N/A';
    if (typeof user === 'object' && user.employee) {
        return [user.employee.first_name, user.employee.last_name].filter(Boolean).join(' ') || user.username || 'N/A';
    }
    return typeof user === 'object' ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || 'N/A' : String(user);
};

export default function ClosureTab({ job }) {
    const closure = job?.closure ?? null;
    
    const autoRevenue = job.revenues?.filter(r => r.status !== 'cancelled').reduce((sum, r) => sum + Number(r.base_amount || 0), 0) || 0;
    const autoCost = job.costs?.filter(c => c.status !== 'cancelled').reduce((sum, c) => sum + Number(c.base_amount || 0), 0) || 0;

    const [formData, setFormData] = useState({
        closure_date: formatDate(closure?.closure_date),
        total_revenue: closure?.total_revenue ?? autoRevenue, 
        total_cost: closure?.total_cost ?? autoCost,        
        outstanding_amount: closure?.outstanding_amount ?? 0,
        closure_remarks: closure?.closure_remarks ?? '',
    });

    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);


    const profit = (Number(formData.total_revenue) || 0) - (Number(formData.total_cost) || 0);

    const handleChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setProcessing(true);
        const payload = { ...formData, job_id: job.id, profit };
        const url = closure ? route('jobs.closures.update', job.id) : route('jobs.closures.store', job.id);
        const method = closure ? 'put' : 'post';

        router[method](url, payload, {
            preserveScroll: true,
            onError: (errs) => setErrors(errs),
            onFinish: () => setProcessing(false),
        });
    };

    if (!closure && !['completed', 'closed'].includes(job.status)) {
        return (
            <div className="text-center py-12 text-gray-500">
                <Lock className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Job must be completed before closing.</p>
                <p className="text-xs mt-1">Current status: <strong>{job.status}</strong></p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Lock className="w-5 h-5 text-purple-600" /> Job Closure
                </h3>
                {closure && (
                    <div className="flex flex-wrap gap-2">
                        {!closure.finance_verified && (
                            <Button size="sm" variant="secondary" onClick={() => router.post(route('jobs.closures.verify-finance', job.id), {}, { preserveScroll: true })}>
                                <CheckCircle className="w-4 h-4 mr-1.5" /> Verify Finance
                            </Button>
                        )}
                        {!closure.operations_verified && (
                            <Button size="sm" variant="secondary" onClick={() => router.post(route('jobs.closures.verify-operations', job.id), {}, { preserveScroll: true })}>
                                <CheckCircle className="w-4 h-4 mr-1.5" /> Verify Operations
                            </Button>
                        )}
                    </div>
                )}
            </div>

            {closure && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                        <p className="text-sm font-medium">Finance Verification</p>
                        <p className={`mt-2 font-semibold ${closure.finance_verified ? 'text-emerald-600' : 'text-gray-500'}`}>
                            {closure.finance_verified ? 'Verified' : 'Pending'}
                        </p>
                    </div>
                    <div className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                        <p className="text-sm font-medium">Operations Verification</p>
                        <p className={`mt-2 font-semibold ${closure.operations_verified ? 'text-emerald-600' : 'text-gray-500'}`}>
                            {closure.operations_verified ? 'Verified' : 'Pending'}
                        </p>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="form-label flex items-center gap-2"><Calendar className="w-4 h-4" /> Closure Date</label>
                        <input type="date" name="closure_date" value={formData.closure_date} onChange={(e) => handleChange('closure_date', e.target.value)} className={`form-input ${errors.closure_date ? 'border-red-500' : ''}`} required />
                    </div>
                    
                    {/* Auto-calculated but editable with warning */}
                    <div>
                        <label className="form-label">Total Revenue (Auto from Invoices)</label>
                        <input type="number" min="0" step="0.01" value={formData.total_revenue} onChange={(e) => handleChange('total_revenue', e.target.value)} className="form-input bg-gray-50 dark:bg-slate-800" />
                        {formData.total_revenue !== autoRevenue && <p className="text-xs text-amber-600 mt-1">⚠️ Manually overridden (Auto: {autoRevenue.toFixed(2)})</p>}
                    </div>

                    <div>
                        <label className="form-label">Total Cost (Auto from Bills/Expenses)</label>
                        <input type="number" min="0" step="0.01" value={formData.total_cost} onChange={(e) => handleChange('total_cost', e.target.value)} className="form-input bg-gray-50 dark:bg-slate-800" />
                        {formData.total_cost !== autoCost && <p className="text-xs text-amber-600 mt-1">⚠️ Manually overridden (Auto: {autoCost.toFixed(2)})</p>}
                    </div>

                    <div>
                        <label className="form-label">Outstanding Amount</label>
                        <input type="number" step="0.01" value={formData.outstanding_amount} onChange={(e) => handleChange('outstanding_amount', e.target.value)} className="form-input" />
                    </div>
                </div>

                <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-emerald-600" />
                        <span className="text-sm font-medium">Calculated Profit</span>
                    </div>
                    <span className={`text-xl font-bold ${profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {job.currency?.code ?? 'NPR'} {profit.toFixed(2)}
                    </span>
                </div>

                <div>
                    <label className="form-label">Closure Remarks</label>
                    <textarea rows={3} value={formData.closure_remarks} onChange={(e) => handleChange('closure_remarks', e.target.value)} className="form-input" placeholder="Reason for manual override or final notes..." />
                </div>

                <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="submit" variant="primary" disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {processing ? 'Saving...' : (closure ? 'Update Closure' : 'Create Closure')}
                    </Button>
                </div>
            </form>

            {closure && (
                <div className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                    <h4 className="font-semibold text-sm mb-3 flex items-center gap-2"><Wallet className="w-4 h-4" /> Closure Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div><p className="text-gray-500">Closed By</p><p className="font-medium">{getUserName(closure.closed_by || closure.closedBy)}</p></div>
                        <div><p className="text-gray-500">Closure Date</p><p className="font-medium">{formatDate(closure.closure_date)}</p></div>
                    </div>
                </div>
            )}
        </div>
    );
}