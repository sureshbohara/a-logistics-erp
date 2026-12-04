import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import { Search, FileText, Eye, User } from 'lucide-react';
import { formatDisplayDate } from '@/Utils/date';

const STATUS_COLORS = {
    pending: 'bg-amber-100 text-amber-700',
    in_progress: 'bg-blue-100 text-blue-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
    returned: 'bg-orange-100 text-orange-700',
    cancelled: 'bg-gray-100 text-gray-700',
};

export default function RequestsIndex({ requests }) {
    const [search, setSearch] = useState('');
    const list = requests?.data ?? (Array.isArray(requests) ? requests : []);

    const filtered = list.filter(r =>
        r.document_type?.toLowerCase().includes(search.toLowerCase()) ||
        r.requestedBy?.username?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AppLayout title="All Approval Requests">
            <Head title="All Approval Requests" />
            <div className="space-y-3">
                <Breadcrumb
                    title="Approvals"
                    subTitle="All Requests"
                    breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'All Requests', href: route('approval.requests.index') },
                    ]}
                />

                <div className="card p-4">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by document type or requester..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-gray-50 dark:bg-slate-700/40 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th text-left">Document Type</th>
                                    <th className="table-th text-left">Workflow</th>
                                    <th className="table-th text-left">Requested By</th>
                                    <th className="table-th text-left">Current Step</th>
                                    <th className="table-th text-left">Status</th>
                                    <th className="table-th text-left">Submitted</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filtered.length > 0 ? filtered.map((request) => (
                                    <tr key={request.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <FileText className="w-4 h-4 text-blue-600" />
                                                <span className="font-medium text-sm">{request.document_type}</span>
                                            </div>
                                        </td>
                                        <td className="table-td text-sm">{request.workflow?.workflow_name || '—'}</td>
                                        <td className="table-td text-sm">
                                            <div className="flex items-center gap-1.5">
                                                <User className="w-3.5 h-3.5 text-gray-400" />
                                                {request.requestedBy?.username || request.requestedBy?.email || '—'}
                                            </div>
                                        </td>
                                        <td className="table-td text-sm">{request.current_step?.step_name || '—'}</td>
                                        <td className="table-td">
                                            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium capitalize ${STATUS_COLORS[request.status]}`}>
                                                {request.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="table-td text-sm">{formatDisplayDate(request.submitted_at)}</td>
                                        <td className="table-td text-right">
                                            <Link 
                                                href={route('approval.requests.show', { request: request.id })} 
                                                className="inline-flex p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                            </Link>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-gray-500">
                                            No requests found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}