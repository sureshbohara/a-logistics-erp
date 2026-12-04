
import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';

import {
    Clock,
    FileText,
    User,
    AlertCircle,
} from 'lucide-react';

import { formatDisplayDate } from '@/Utils/date';

export default function PendingApprovals({ approvals }) {
    const list =
        approvals?.data ??
        (Array.isArray(approvals) ? approvals : []);

    return (
        <AppLayout title="Pending Approvals">
            <Head title="Pending Approvals" />

            <div className="space-y-3">

                <Breadcrumb
                    title="Approvals"
                    subTitle="Pending Requests"
                    breadcrumbItems={[
                        {
                            label: 'Dashboard',
                            href: route('dashboard'),
                        },
                        {
                            label: 'Pending Approvals',
                            href: route('approval.pending'),
                        },
                    ]}
                />

                <div className="card p-6">

           
                    <div className="flex items-center gap-3 mb-6">

                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-white">
                            <Clock className="w-6 h-6" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Pending Approvals
                            </h1>

                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Documents awaiting your decision
                            </p>
                        </div>

                        <div className="ml-auto">
                            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                                {list.length} pending
                            </span>
                        </div>

                    </div>

             
                    {list.length > 0 ? (

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                            {list.map((request) => {

                               
                                const requestedBy =
                                    request.requestedBy ??
                                    request.requested_by ??
                                    null;

                                const workflow =
                                    request.workflow ?? null;

                                const currentStep =
                                    request.currentStep ??
                                    request.current_step ??
                                    null;

                                const requesterName =
                                    requestedBy?.username ||
                                    requestedBy?.email ||
                                    'Unknown';

                                return (
                                    <Link
                                        key={request.id}
                                        href={route(
                                            'approval.requests.show',
                                            {
                                                request: request.id,
                                            }
                                        )}
                                        className="block p-5 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors bg-white dark:bg-slate-800 group"
                                    >

                                 
                                        <div className="flex items-start justify-between mb-3">

                                            <div className="flex items-center gap-2">

                                                <FileText className="w-5 h-5 text-blue-600" />

                                                <span className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                                                    {request.document_type}
                                                </span>

                                            </div>

                                            <span className="text-xs text-gray-400">
                                                {formatDisplayDate(
                                                    request.submitted_at
                                                )}
                                            </span>

                                        </div>

                                   
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-blue-600 transition-colors">
                                            {workflow?.workflow_name ||
                                                'Approval Request'}
                                        </h3>

                                 
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                            Current Step:

                                            <span className="font-medium text-gray-800 dark:text-gray-200 ml-1">
                                                {currentStep?.step_name || '—'}
                                            </span>
                                        </p>

                                     
                                        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 pt-3 border-t border-gray-100 dark:border-slate-700">

                                            <User className="w-3.5 h-3.5" />

                                            <span>
                                                Requested by:
                                            </span>

                                            <span className="font-medium text-gray-700 dark:text-gray-300">
                                                {requesterName}
                                            </span>

                                        </div>

                                    </Link>
                                );
                            })}

                        </div>

                    ) : (

                  
                        <div className="text-center py-16">

                            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-emerald-500 opacity-30" />

                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">
                                No pending approvals
                            </p>

                            <p className="text-sm text-gray-400 mt-1">
                                You're all caught up!
                            </p>

                        </div>

                    )}

                </div>

            </div>
        </AppLayout>
    );
}
