import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import Button from '@/Components/Shared/Button';
import { Check, X } from 'lucide-react';
import { formatDate } from '@/Utils/date';

export default function ApprovalModal({ isOpen, onClose, action, request }) {
    const [remarks, setRemarks] = useState('');
    const [processing, setProcessing] = useState(false);

    const isApprove = action === 'approve';

    useEffect(() => {
        if (isOpen) {
            setRemarks('');
            setProcessing(false);
        }
    }, [isOpen, action, request]);

    const submit = () => {
        if (!request) return;
        setProcessing(true);

        const routeName = isApprove
            ? 'hr.leave-requests.approve'
            : 'hr.leave-requests.reject';
            
        router.post(route(routeName, { leaveRequest: request.id }), {
            action: isApprove ? 'approve' : 'reject', 
            remarks: remarks || null,                 
        }, {
            preserveScroll: true,
            onSuccess: () => { setProcessing(false); onClose(); },
            onError: () => setProcessing(false),
        });
    };

    if (!request) return null;

    const emp = request.employee ?? {};
    const leaveType = request.leaveType ?? request.leave_type ?? {};   

    return (
        <Modal isOpen={isOpen} onClose={onClose}
            title={isApprove ? 'Approve Leave Request' : 'Reject Leave Request'}
            size="md">
            <div className="space-y-4">
                <div className={`flex items-start gap-3 p-3 rounded-lg border ${
                    isApprove
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                        : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                }`}>
                    {isApprove
                        ? <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        : <X className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />}
                    <div className="text-sm">
                        <p className={isApprove ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}>
                            {isApprove
                                ? "Approving will move these days from pending to used balance."
                                : "Rejecting will release the reserved pending days back to available balance."}
                        </p>
                    </div>
                </div>

                <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-3 space-y-1 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-500">Employee</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                            {emp?.first_name ?? '—'} {emp?.last_name ?? ''}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Leave Type</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                            {leaveType?.leave_name ?? '—'}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Dates</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                            {formatDate(request.from_date)} → {formatDate(request.to_date)}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Total Days</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                            {Number(request.total_days ?? 0).toFixed(1)}
                        </span>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Remarks (optional)
                    </label>
                    <textarea
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        rows={3}
                        placeholder={isApprove ? 'e.g., Approved as requested' : 'e.g., Insufficient balance'}
                        className="inputClass w-full"
                    />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant={isApprove ? 'primary' : 'secondary'}
                        onClick={submit}
                        disabled={processing}
                    >
                        {processing ? 'Processing...' : isApprove ? 'Approve' : 'Reject'}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}