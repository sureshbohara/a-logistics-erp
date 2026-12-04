
import React from 'react';

import { Head } from '@inertiajs/react';

import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';

import {
    History as HistoryIcon,
    CheckCircle,
    XCircle,
    FileText,
    User,
    RotateCcw,
} from 'lucide-react';

import { formatDisplayDate } from '@/Utils/date';


const DECISION_COLORS = {
    approved:
        'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',

    rejected:
        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',

    returned:
        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
};


const DECISION_ICONS = {
    approved: CheckCircle,
    rejected: XCircle,
    returned: RotateCcw,
};


const getUserName = (user) => {
    if (!user) {
        return '—';
    }

    return (
        user.username
        ?? user.name
        ?? user.email
        ?? '—'
    );
};


export default function ApprovalHistory({ approvals }) {

  
    const list =
        approvals?.data
        ?? (Array.isArray(approvals) ? approvals : []);

    return (
        <AppLayout title="Approval History">

            <Head title="Approval History" />

            <div className="space-y-3">

                {/* Breadcrumb */}
                <Breadcrumb
                    title="Approvals"
                    subTitle="Decision History"
                    breadcrumbItems={[
                        {
                            label: 'Dashboard',
                            href: route('dashboard'),
                        },
                        {
                            label: 'Approval History',
                            href: route('approval.history'),
                        },
                    ]}
                />

                <div className="card p-6">

                    {/* Header */}
                    <div className="flex items-center gap-3 mb-6">

                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white">
                            <HistoryIcon className="w-6 h-6" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Approval History
                            </h1>

                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Your past approval decisions
                            </p>
                        </div>

                    </div>

                    {/* History Table */}
                    {list.length > 0 ? (

                        <div className="overflow-x-auto">

                            <table className="w-full min-w-[800px]">

                                <thead className="bg-gray-50 dark:bg-slate-700/40 border-b border-gray-200 dark:border-slate-700">

                                    <tr>
                                        <th className="table-th text-left">
                                            Document
                                        </th>

                                        <th className="table-th text-left">
                                            Workflow
                                        </th>

                                        <th className="table-th text-left">
                                            Step
                                        </th>

                                        <th className="table-th text-left">
                                            Requested By
                                        </th>

                                        <th className="table-th text-left">
                                            Decision
                                        </th>

                                        <th className="table-th text-left">
                                            Decided On
                                        </th>

                                        <th className="table-th text-left">
                                            Comments
                                        </th>
                                    </tr>

                                </thead>

                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">

                                    {list.map((approval) => {

                                       
                                        const request =
                                            approval.approvalRequest
                                            ?? approval.approval_request
                                            ?? null;

                                        const workflow =
                                            request?.workflow
                                            ?? null;

                                        const requestedBy =
                                            request?.requestedBy
                                            ?? request?.requested_by
                                            ?? null;

                                        const step =
                                            approval.step
                                            ?? null;

                                        const decision =
                                            approval.decision
                                            ?? 'pending';

                                        const Icon =
                                            DECISION_ICONS[decision]
                                            ?? HistoryIcon;

                                        const decisionColor =
                                            DECISION_COLORS[decision]
                                            ?? 'bg-gray-100 text-gray-700';

                                        return (

                                            <tr
                                                key={approval.id}
                                                className="hover:bg-gray-50 dark:hover:bg-slate-700/40"
                                            >

                                                {/* Document */}
                                                <td className="table-td">

                                                    <div className="flex items-center gap-2">

                                                        <FileText className="w-4 h-4 text-blue-600" />

                                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {request?.document_type ?? '—'}
                                                        </span>

                                                    </div>

                                                </td>

                                                {/* Workflow */}
                                                <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                                    {workflow?.workflow_name ?? '—'}
                                                </td>

                                                {/* Step */}
                                                <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                                    {step?.step_name ?? '—'}
                                                </td>

                                                {/* Requested By */}
                                                <td className="table-td text-sm">

                                                    <div className="flex items-center gap-1.5">

                                                        <User className="w-3.5 h-3.5 text-gray-400" />

                                                        <span className="text-gray-700 dark:text-gray-300">
                                                            {getUserName(requestedBy)}
                                                        </span>

                                                    </div>

                                                </td>

                                                {/* Decision */}
                                                <td className="table-td">

                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium capitalize ${decisionColor}`}
                                                    >

                                                        <Icon className="w-3 h-3" />

                                                        {decision}

                                                    </span>

                                                </td>

                                                {/* Decided On */}
                                                <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                                    {approval.decided_at
                                                        ? formatDisplayDate(approval.decided_at)
                                                        : '—'}
                                                </td>

                                                {/* Comments */}
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-400 max-w-xs">

                                                    <span className="block truncate">
                                                        {approval.comments ?? '—'}
                                                    </span>

                                                </td>

                                            </tr>

                                        );
                                    })}

                                </tbody>

                            </table>

                        </div>

                    ) : (

                        /* Empty State */
                        <div className="text-center py-16">

                            <HistoryIcon className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />

                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">
                                No approval history yet
                            </p>

                        </div>

                    )}

                </div>

            </div>

        </AppLayout>
    );
}
