import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import {
    Lock,
    CheckCircle,
    Save,
    Calendar,
    TrendingUp,
    Wallet,
} from 'lucide-react';

import Button from '@/Components/Shared/Button';

const formatDate = (date) => {
    if (!date) {
        return new Date().toISOString().split('T')[0];
    }

    return String(date).substring(0, 10);
};

const getUserName = (user) => {
    if (!user) return 'N/A';


    if (typeof user === 'string' || typeof user === 'number') {
        return String(user);
    }


    if (typeof user === 'object') {
        if (user.employee) {
            return [
                user.employee.first_name,
                user.employee.last_name,
            ].filter(Boolean).join(' ') || user.username || user.email || 'N/A';
        }

        return [
            user.first_name,
            user.last_name,
        ].filter(Boolean).join(' ') || user.username || user.email || 'N/A';
    }

    return 'N/A';
};

const getInitialData = (closure) => ({
    closure_date: formatDate(closure?.closure_date),
    total_revenue: closure?.total_revenue ?? 0,
    total_cost: closure?.total_cost ?? 0,
    outstanding_amount: closure?.outstanding_amount ?? 0,
    closure_remarks: closure?.closure_remarks ?? '',
});

export default function ClosureTab({ job }) {
    const closure = job?.closure ?? null;

    const [formData, setFormData] = useState(
        () => getInitialData(closure)
    );

    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        setFormData(getInitialData(closure));
        setErrors({});
    }, [closure]);

    const handleChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const profit =
        (Number(formData.total_revenue) || 0) -
        (Number(formData.total_cost) || 0);


    const handleSubmit = (e) => {
        e.preventDefault();

        setProcessing(true);
        setErrors({});

        const payload = {
            ...formData,
            job_id: job.id,
            profit,
        };

        const url = closure
            ? route('jobs.closures.update', job.id)
            : route('jobs.closures.store', job.id);

        const method = closure ? 'put' : 'post';

        router[method](url, payload, {
            preserveScroll: true,

            onError: (errors) => {
                setErrors(errors);
            },

            onFinish: () => {
                setProcessing(false);
            },
        });
    };


    const verifyFinance = () => {
        if (!confirm('Are you sure you want to verify finance?')) return;

        router.post(
            route('jobs.closures.verify-finance', job.id),
            {},
            { preserveScroll: true }
        );
    };

 
    const verifyOperations = () => {
        if (!confirm('Are you sure you want to verify operations?')) return;

        router.post(
            route('jobs.closures.verify-operations', job.id),
            {},
            { preserveScroll: true }
        );
    };


    if (
        !closure &&
        job.status !== 'completed' &&
        job.status !== 'closed'
    ) {
        return (
            <div className="text-center py-12 text-gray-500">
                <Lock className="w-12 h-12 mx-auto mb-3 opacity-20" />

                <p className="text-sm">
                    Job must be completed before closing.
                </p>

                <p className="text-xs mt-1">
                    Current status: <strong>{job.status}</strong>
                </p>
            </div>
        );
    }


    const closedByUser =
        closure?.closed_by && typeof closure.closed_by === 'object'
            ? closure.closed_by
            : closure?.closedBy ?? null;

    const closedByName = getUserName(closedByUser);

    return (
        <div className="space-y-6">

     
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Lock className="w-5 h-5 text-purple-600" />
                    Job Closure
                </h3>

                {closure && (
                    <div className="flex flex-wrap gap-2">

                        {!closure.finance_verified && (
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={verifyFinance}
                            >
                                <CheckCircle className="w-4 h-4 mr-1.5" />
                                Verify Finance
                            </Button>
                        )}

                        {!closure.operations_verified && (
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={verifyOperations}
                            >
                                <CheckCircle className="w-4 h-4 mr-1.5" />
                                Verify Operations
                            </Button>
                        )}

                    </div>
                )}
            </div>


            {closure && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                    <div className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                        <p className="text-sm font-medium">
                            Finance Verification
                        </p>

                        <p className={`mt-2 font-semibold ${
                            closure.finance_verified
                                ? 'text-emerald-600'
                                : 'text-gray-500'
                        }`}>
                            {closure.finance_verified ? 'Verified' : 'Pending'}
                        </p>
                    </div>

                    <div className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                        <p className="text-sm font-medium">
                            Operations Verification
                        </p>

                        <p className={`mt-2 font-semibold ${
                            closure.operations_verified
                                ? 'text-emerald-600'
                                : 'text-gray-500'
                        }`}>
                            {closure.operations_verified ? 'Verified' : 'Pending'}
                        </p>
                    </div>

                </div>
            )}

     
            <form onSubmit={handleSubmit} className="space-y-5">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            
                    <div>
                        <label className="form-label flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            Closure Date
                        </label>

                        <input
                            type="date"
                            name="closure_date"
                            value={formData.closure_date}
                            onChange={(e) =>
                                handleChange('closure_date', e.target.value)
                            }
                            className={`form-input ${
                                errors.closure_date ? 'border-red-500' : ''
                            }`}
                            required
                        />

                        {errors.closure_date && (
                            <p className="text-xs text-red-500 mt-1">
                                {errors.closure_date}
                            </p>
                        )}
                    </div>

               
                    <div>
                        <label className="form-label">
                            Total Revenue
                        </label>

                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.total_revenue}
                            onChange={(e) =>
                                handleChange('total_revenue', e.target.value)
                            }
                            className="form-input"
                        />

                        {errors.total_revenue && (
                            <p className="text-xs text-red-500 mt-1">
                                {errors.total_revenue}
                            </p>
                        )}
                    </div>

             
                    <div>
                        <label className="form-label">
                            Total Cost
                        </label>

                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.total_cost}
                            onChange={(e) =>
                                handleChange('total_cost', e.target.value)
                            }
                            className="form-input"
                        />

                        {errors.total_cost && (
                            <p className="text-xs text-red-500 mt-1">
                                {errors.total_cost}
                            </p>
                        )}
                    </div>


                    <div>
                        <label className="form-label">
                            Outstanding Amount
                        </label>

                        <input
                            type="number"
                            step="0.01"
                            value={formData.outstanding_amount}
                            onChange={(e) =>
                                handleChange('outstanding_amount', e.target.value)
                            }
                            className="form-input"
                        />

                        {errors.outstanding_amount && (
                            <p className="text-xs text-red-500 mt-1">
                                {errors.outstanding_amount}
                            </p>
                        )}
                    </div>

                </div>

       
                <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">

                    <div className="flex justify-between items-center">

                        <div className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-emerald-600" />

                            <span className="text-sm font-medium">
                                Calculated Profit
                            </span>
                        </div>

                        <span className={`text-xl font-bold ${
                            profit >= 0
                                ? 'text-emerald-600'
                                : 'text-red-600'
                        }`}>
                            {job.currency?.code ?? ''} {profit.toFixed(2)}
                        </span>

                    </div>

                    <p className="text-xs text-gray-500 mt-2">
                        Total Revenue - Total Cost
                    </p>

                </div>

      
                <div>
                    <label className="form-label">
                        Closure Remarks
                    </label>

                    <textarea
                        rows={3}
                        value={formData.closure_remarks}
                        onChange={(e) =>
                            handleChange('closure_remarks', e.target.value)
                        }
                        className="form-input"
                        placeholder="Enter closure remarks..."
                    />

                    {errors.closure_remarks && (
                        <p className="text-xs text-red-500 mt-1">
                            {errors.closure_remarks}
                        </p>
                    )}
                </div>

     
                <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button
                        type="submit"
                        variant="primary"
                        disabled={processing}
                    >
                        <Save className="w-4 h-4 mr-1.5" />

                        {processing
                            ? 'Saving...'
                            : closure
                                ? 'Update Closure'
                                : 'Create Closure'}
                    </Button>
                </div>

            </form>

 
            {closure && (
                <div className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">

                    <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                        <Wallet className="w-4 h-4" />
                        Closure Information
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">

                        <div>
                            <p className="text-gray-500">Closed By</p>

                            <p className="font-medium">
                                {closedByName}
                            </p>
                        </div>

                        <div>
                            <p className="text-gray-500">Closure Date</p>

                            <p className="font-medium">
                                {formatDate(closure.closure_date)}
                            </p>
                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}
