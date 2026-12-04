
import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';

import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

import {
    ArrowLeft,
    CheckCircle,
    XCircle,
    RotateCcw,
    FileText,
    User,
    Calendar,
    MessageSquare,
} from 'lucide-react';

import { formatDisplayDate } from '@/Utils/date';

const STATUS_COLORS = {
    pending: 'bg-amber-100 text-amber-700',
    in_progress: 'bg-blue-100 text-blue-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
    returned: 'bg-orange-100 text-orange-700',
    cancelled: 'bg-gray-100 text-gray-700',
};

const displayDate = (date) => {
    if (!date) {
        return 'N/A';
    }

    return formatDisplayDate(date);
};

export default function ApprovalRequestShow({
    request,
    approvalRequest: approvalRequestProp,
}) {
    const { auth } = usePage().props;

    const approvalRequest = request ?? approvalRequestProp ?? null;

    const [decision, setDecision] = useState(null);
    const [comments, setComments] = useState('');
    const [submitting, setSubmitting] = useState(false);

    if (!approvalRequest || !approvalRequest.id) {
        return (
            <AppLayout title="Approval Request">
                <Head title="Approval Request" />

                <div className="p-8 text-center">
                    <p className="text-gray-600 dark:text-gray-300">
                        Approval request data not found.
                    </p>

                    <Link
                        href={route('approval.pending')}
                        className="inline-block mt-4 text-blue-600 hover:underline"
                    >
                        Back to Pending Requests
                    </Link>
                </div>
            </AppLayout>
        );
    }

    const workflow =
        approvalRequest.workflow
        ?? null;

    const requestedBy =
        approvalRequest.requestedBy
        ?? approvalRequest.requested_by
        ?? null;

    const currentStep =
        approvalRequest.currentStep
        ?? approvalRequest.current_step
        ?? null;

    const approvals =
        approvalRequest.approvals
        ?? [];


    const status = approvalRequest.status ?? 'pending';

    const formattedStatus = status.replace(/_/g, ' ');

    const statusColor =
        STATUS_COLORS[status]
        ?? 'bg-gray-100 text-gray-700';

  
    const isRequester =
        String(auth?.user?.id) === String(requestedBy?.id);


    const handleSubmit = (decisionType) => {
        if (!approvalRequest?.id) {
            alert('Approval request ID is missing.');
            return;
        }

        if (
            (decisionType === 'rejected' || decisionType === 'returned')
            && !comments.trim()
        ) {
            alert(
                'Comments are required when Rejecting or Returning a request.'
            );

            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to ${decisionType.toUpperCase()} this request?`
        );

        if (!confirmed) {
            return;
        }

        setSubmitting(true);

        router.post(
            route('approval.requests.decide', {
                approvalRequest: approvalRequest.id,
            }),
            {
                decision: decisionType,
                comments: comments,
            },
            {
                preserveScroll: true,

                onSuccess: () => {
                    setDecision(null);
                    setComments('');
                },

                onFinish: () => {
                    setSubmitting(false);
                },
            }
        );
    };

   
    const handleCancel = () => {
        if (!approvalRequest?.id) {
            alert('Approval request ID is missing.');
            return;
        }

        const confirmed = window.confirm(
            'Are you sure you want to cancel this approval request?'
        );

        if (!confirmed) {
            return;
        }

        router.post(
            route('approval.requests.cancel', {
                approvalRequest: approvalRequest.id,
            }),
            {},
            {
                preserveScroll: true,
            }
        );
    };

 
    const getUserName = (user) => {
        if (!user) {
            return 'Unknown';
        }

        return (
            user.username
            ?? user.name
            ?? user.email
            ?? 'Unknown'
        );
    };

 
    const getDecisionLabel = (value) => {
        if (!value) {
            return 'Pending';
        }

        return value.replace(/_/g, ' ');
    };

    return (
        <AppLayout title={`Request ${approvalRequest.id}`}>
            <Head title="Approval Request Details" />

            <div className="space-y-4">

                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb
                        title="Approvals"
                        subTitle="Request Details"
                        breadcrumbItems={[
                            {
                                label: 'Dashboard',
                                href: route('dashboard'),
                            },
                            {
                                label: 'Pending',
                                href: route('approval.pending'),
                            },
                            {
                                label: 'Request Details',
                                href: '#',
                            },
                        ]}
                    />

                    <div className="flex gap-2">

                        <Link href={route('approval.pending')}>
                            <Button variant="secondary" size="md">
                                <ArrowLeft className="w-4 h-4 mr-1.5" />
                                Back
                            </Button>
                        </Link>

                        {status === 'pending' && isRequester && (
                            <Button
                                variant="danger"
                                size="md"
                                onClick={handleCancel}
                            >
                                Cancel Request
                            </Button>
                        )}

                    </div>
                </div>

                {/* Request Information */}
                <div className="card p-6">

                    <div className="flex items-start gap-4">

                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                            <FileText className="w-7 h-7" />
                        </div>

                        <div className="flex-1">

                            <div className="flex items-center gap-3 flex-wrap mb-2">

                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {workflow?.workflow_name ?? 'Approval Request'}
                                </h1>

                                <span
                                    className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusColor}`}
                                >
                                    {formattedStatus}
                                </span>

                            </div>

                            <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-300">

                                <span className="flex items-center gap-1.5">
                                    <FileText className="w-4 h-4 text-gray-400" />

                                    Type:

                                    <span className="font-medium">
                                        {approvalRequest.document_type ?? 'N/A'}
                                    </span>
                                </span>

                                <span className="flex items-center gap-1.5">
                                    <User className="w-4 h-4 text-gray-400" />

                                    Requested by:

                                    <span className="font-medium">
                                        {getUserName(requestedBy)}
                                    </span>
                                </span>

                                <span className="flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4 text-gray-400" />

                                    {displayDate(
                                        approvalRequest.submitted_at
                                        ?? approvalRequest.created_at
                                    )}
                                </span>

                            </div>
                        </div>
                    </div>

                    {/* Requester Remarks */}
                    {approvalRequest.remarks && (
                        <div className="mt-6 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">

                            <div className="flex items-center gap-2 mb-2">
                                <MessageSquare className="w-4 h-4 text-gray-500" />

                                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Requester Remarks
                                </span>
                            </div>

                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
                                {approvalRequest.remarks}
                            </p>

                        </div>
                    )}

                </div>

                {/* Approval Decision */}
                {['pending', 'in_progress'].includes(status) && (
                    <div className="card p-6 border-l-4 border-l-blue-500">

                        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                            Your Decision

                            <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">
                                (Current Step: {currentStep?.step_name ?? 'N/A'})
                            </span>
                        </h2>

                        {/* Decision Options */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">

                            {/* Approve */}
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => setDecision('approved')}
                                className={`p-4 rounded-xl border-2 transition-all ${
                                    decision === 'approved'
                                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                                        : 'border-gray-200 dark:border-slate-700 hover:border-emerald-300'
                                }`}
                            >
                                <CheckCircle
                                    className={`w-8 h-8 mx-auto mb-2 ${
                                        decision === 'approved'
                                            ? 'text-emerald-600'
                                            : 'text-gray-400'
                                    }`}
                                />

                                <p className="font-semibold text-sm text-gray-900 dark:text-white">
                                    Approve
                                </p>

                                <p className="text-xs text-gray-500 mt-1">
                                    Move to next step
                                </p>
                            </button>

                            {/* Reject */}
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => setDecision('rejected')}
                                className={`p-4 rounded-xl border-2 transition-all ${
                                    decision === 'rejected'
                                        ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                                        : 'border-gray-200 dark:border-slate-700 hover:border-red-300'
                                }`}
                            >
                                <XCircle
                                    className={`w-8 h-8 mx-auto mb-2 ${
                                        decision === 'rejected'
                                            ? 'text-red-600'
                                            : 'text-gray-400'
                                    }`}
                                />

                                <p className="font-semibold text-sm text-gray-900 dark:text-white">
                                    Reject
                                </p>

                                <p className="text-xs text-gray-500 mt-1">
                                    Decline permanently
                                </p>
                            </button>

                            {/* Return */}
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => setDecision('returned')}
                                className={`p-4 rounded-xl border-2 transition-all ${
                                    decision === 'returned'
                                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                                        : 'border-gray-200 dark:border-slate-700 hover:border-orange-300'
                                }`}
                            >
                                <RotateCcw
                                    className={`w-8 h-8 mx-auto mb-2 ${
                                        decision === 'returned'
                                            ? 'text-orange-600'
                                            : 'text-gray-400'
                                    }`}
                                />

                                <p className="font-semibold text-sm text-gray-900 dark:text-white">
                                    Return
                                </p>

                                <p className="text-xs text-gray-500 mt-1">
                                    Send back for changes
                                </p>
                            </button>

                        </div>

                        {/* Comments and Submit */}
                        {decision && (
                            <div className="space-y-3 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">

                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Comments

                                    {(decision === 'rejected' || decision === 'returned') && (
                                        <span className="text-red-500 ml-1">
                                            *
                                        </span>
                                    )}
                                </label>

                                <textarea
                                    rows={3}
                                    value={comments}
                                    onChange={(event) => setComments(event.target.value)}
                                    placeholder={
                                        decision === 'returned'
                                            ? 'Explain what needs to be changed...'
                                            : 'Add your comments (optional)...'
                                    }
                                    disabled={submitting}
                                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                />

                                <Button
                                    variant={
                                        decision === 'approved'
                                            ? 'primary'
                                            : decision === 'rejected'
                                                ? 'danger'
                                                : 'secondary'
                                    }
                                    onClick={() => handleSubmit(decision)}
                                    isLoading={submitting}
                                    className="w-full"
                                >
                                    Submit Decision
                                </Button>

                            </div>
                        )}

                    </div>
                )}

                {/* Approval Timeline */}
                <div className="card p-6">

                    <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                        Approval Timeline
                    </h2>

                    {Array.isArray(approvals) && approvals.length > 0 ? (

                        <div className="space-y-3">

                            {approvals.map((approval) => {
                                const approver =
                                    approval.approver
                                    ?? null;

                                const step =
                                    approval.step
                                    ?? null;

                                const approvalDecision =
                                    approval.decision
                                    ?? approval.status
                                    ?? 'pending';

                                const approvalStatusColor =
                                    STATUS_COLORS[approvalDecision]
                                    ?? 'bg-gray-100 text-gray-700';

                                return (
                                    <div
                                        key={approval.id}
                                        className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700"
                                    >

                                        <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                                            <User className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                                        </div>

                                        <div className="flex-1">

                                            <div className="flex items-center gap-2 flex-wrap mb-1">

                                                <span className="font-medium text-sm text-gray-900 dark:text-white">
                                                    {getUserName(approver)}
                                                </span>

                                                <span
                                                    className={`inline-flex px-2 py-0.5 rounded text-xs font-medium capitalize ${approvalStatusColor}`}
                                                >
                                                    {getDecisionLabel(approvalDecision)}
                                                </span>

                                                <span className="text-xs text-gray-400">
                                                    At step: {step?.step_name ?? 'N/A'}
                                                </span>

                                            </div>

                                            {approval.comments && (
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 bg-white dark:bg-slate-900 p-2 rounded border border-gray-100 dark:border-slate-700">
                                                    {approval.comments}
                                                </p>
                                            )}

                                            <p className="text-xs text-gray-400 mt-1">
                                                {displayDate(
                                                    approval.decided_at
                                                    ?? approval.created_at
                                                )}
                                            </p>

                                        </div>

                                    </div>
                                );
                            })}

                        </div>

                    ) : (

                        <p className="text-sm text-gray-500 text-center py-6">
                            No approvals recorded yet.
                        </p>

                    )}

                </div>

            </div>
        </AppLayout>
    );
}
