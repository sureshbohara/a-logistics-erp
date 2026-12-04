import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    ArrowLeft, ShieldCheck, User, Clock, Globe, FileText,
    ArrowRight, PlusCircle, Edit3, Trash2, Tag, Link as LinkIcon
} from 'lucide-react';

const EVENT_CONFIG = {
    created: { icon: PlusCircle, color: 'bg-emerald-100 text-emerald-700', label: 'Created' },
    updated: { icon: Edit3, color: 'bg-blue-100 text-blue-700', label: 'Updated' },
    deleted: { icon: Trash2, color: 'bg-red-100 text-red-700', label: 'Deleted' },
};

export default function AuditShow({ log }) {
    const config = EVENT_CONFIG[log.event] || EVENT_CONFIG.updated;
    const Icon = config.icon;


    let oldVals = {};
    let newVals = {};

    try {
        oldVals = typeof log.old_values === 'string' ? JSON.parse(log.old_values) : (log.old_values || {});
    } catch (e) {
        console.error("Error parsing old_values:", e);
        oldVals = {};
    }

    try {
        newVals = typeof log.new_values === 'string' ? JSON.parse(log.new_values) : (log.new_values || {});
    } catch (e) {
        console.error("Error parsing new_values:", e);
        newVals = {};
    }

    const allKeys = new Set([...Object.keys(oldVals), ...Object.keys(newVals)]);
    const changes = Array.from(allKeys);

    const formatValue = (val) => {
        if (val === null || val === undefined) return '—';
        if (typeof val === 'object') return JSON.stringify(val);
        return String(val);
    };

    return (
        <AppLayout title="Audit Log Details">
            <Head title={`Audit Log - ${log.event}`} />
            <div className="space-y-3">

              
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="System"
                        subTitle="Audit Log Details"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Audit Trail', href: route('audit.logs.index') },
                        ]}
                    />
                    <Link href={route('audit.logs.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Audit Trail
                        </Button>
                    </Link>
                </div>

              
                <div className="card p-6">
                    <div className="flex items-start gap-4">
                        <div className={`w-14 h-14 rounded-xl ${config.color} flex items-center justify-center flex-shrink-0`}>
                            <Icon className="w-7 h-7" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap mb-2">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {config.label} Event
                                </h1>
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300">
                                    <FileText className="w-3.5 h-3.5" />
                                    {log.subject_type}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 text-sm">
                                {log.user && (
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Performed By</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{log.user.name}</p>
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-gray-400" />
                                    <div>
                                        <p className="text-xs text-gray-500">Timestamp</p>
                                        <p className="font-medium text-gray-900 dark:text-white">{log.created_at_exact}</p>
                                    </div>
                                </div>
                                {log.ip_address && (
                                    <div className="flex items-center gap-2">
                                        <Globe className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">IP Address</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{log.ip_address}</p>
                                        </div>
                                    </div>
                                )}
                                {log.method && (
                                    <div className="flex items-center gap-2">
                                        <LinkIcon className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">HTTP Method</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{log.method}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {log.url && (
                                <div className="mt-3 p-2 bg-gray-50 dark:bg-slate-900/50 rounded text-xs font-mono text-gray-600 dark:text-gray-400 break-all">
                                    URL: {log.url}
                                </div>
                            )}

                            {log.tags && log.tags.length > 0 && (
                                <div className="flex items-center gap-2 mt-3 flex-wrap">
                                    <Tag className="w-4 h-4 text-gray-400" />
                                    {log.tags.map((tag, idx) => (
                                        <span key={idx} className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

          
                {changes.length > 0 ? (
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5 text-blue-600" />
                            Field Changes ({changes.length})
                        </h2>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-slate-700/40">
                                    <tr>
                                        <th className="table-th text-left">Field</th>
                                        <th className="table-th text-left">Old Value</th>
                                        <th className="table-th text-center"></th>
                                        <th className="table-th text-left">New Value</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {changes.map((key) => (
                                        <tr key={key}>
                                            <td className="table-td font-medium capitalize text-gray-900 dark:text-white">
                                                {key.replace(/_/g, ' ')}
                                            </td>
                                            <td className="table-td">
                                                <span className="text-red-600 dark:text-red-400 line-through bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded text-sm">
                                                    {formatValue(oldVals[key])}
                                                </span>
                                            </td>
                                            <td className="table-td text-center">
                                                <ArrowRight className="w-4 h-4 text-gray-400 mx-auto" />
                                            </td>
                                            <td className="table-td">
                                                <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded text-sm font-medium">
                                                    {formatValue(newVals[key])}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="card p-6 text-center">
                        <p className="text-gray-500 dark:text-gray-400">
                            {log.event === 'created' 
                                ? 'This record was created. No previous values to compare.' 
                                : log.event === 'deleted'
                                    ? 'This record was deleted. No new values to show.'
                                    : 'No field changes recorded for this event.'}
                        </p>
                    </div>
                )}

      
                {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4">Additional Metadata</h2>
                        <pre className="bg-gray-50 dark:bg-slate-900 p-4 rounded-lg text-xs overflow-x-auto">
                            {JSON.stringify(log.metadata, null, 2)}
                        </pre>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}