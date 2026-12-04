import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import {
    ShieldCheck, Search, Filter, X, Eye, Calendar, User,
    PlusCircle, Edit3, Trash2, FileText, ArrowRight, Clock, Globe
} from 'lucide-react';

const EVENT_CONFIG = {
    created: { icon: PlusCircle, color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    updated: { icon: Edit3, color: 'bg-blue-100 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
    deleted: { icon: Trash2, color: 'bg-red-100 text-red-700 border-red-200', dot: 'bg-red-500' },
};

export default function AuditIndex({ logs, filters = {}, subjectTypes = [], users = [], events = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [event, setEvent] = useState(filters.event || '');
    const [subjectType, setSubjectType] = useState(filters.subject_type || '');
    const [userId, setUserId] = useState(filters.user_id || '');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');

    const applyFilters = () => {
        router.get(route('audit.logs.index'), {
            search, event, subject_type: subjectType,
            user_id: userId, date_from: dateFrom, date_to: dateTo,
        }, { preserveState: true, preserveScroll: true });
    };

    const resetFilters = () => {
        setSearch(''); setEvent(''); setSubjectType('');
        setUserId(''); setDateFrom(''); setDateTo('');
        router.get(route('audit.logs.index'), {}, { preserveState: true });
    };

    const hasActiveFilters = search || event || subjectType || userId || dateFrom || dateTo;

    const list = logs?.data ?? [];

    return (
        <AppLayout title="Audit Trail">
            <Head title="Audit Trail" />
            <div className="space-y-3">

            
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="System"
                        subTitle="Audit Trail"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Audit Trail', href: route('audit.logs.index') },
                        ]}
                    />
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-blue-100 text-blue-800">
                            <ShieldCheck className="w-4 h-4 mr-1.5" />
                            {logs?.total || 0} records
                        </span>
                    </div>
                </div>

             
                <div className="card p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <Filter className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filters</h3>
                        {hasActiveFilters && (
                            <button onClick={resetFilters} className="ml-auto text-xs text-red-600 hover:text-red-700 flex items-center gap-1">
                                <X className="w-3 h-3" /> Clear All
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
                
                        <div className="relative lg:col-span-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search event, model, IP..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>

                    
                        <select value={event} onChange={(e) => { setEvent(e.target.value); applyFilters(); }} className="inputClass">
                            <option value="">All Events</option>
                            {events.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>

               
                        <select value={subjectType} onChange={(e) => { setSubjectType(e.target.value); applyFilters(); }} className="inputClass">
                            <option value="">All Models</option>
                            {subjectTypes.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>

                    
                        <select value={userId} onChange={(e) => { setUserId(e.target.value); applyFilters(); }} className="inputClass">
                            <option value="">All Users</option>
                            {users.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>

                 
                      
                    </div>

           
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-3 mt-3">

                          <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => { setDateFrom(e.target.value); }}
                            onBlur={applyFilters}
                            className="inputClass"
                            placeholder="From Date"
                        />
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => { setDateTo(e.target.value); }}
                            onBlur={applyFilters}
                            className="inputClass"
                            placeholder="To Date"
                        />
                        <button onClick={applyFilters} className="col-span-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                            <Search className="w-4 h-4" /> Apply Filters
                        </button>
                    </div>
                </div>

           
                <div className="card p-6">
                    {list.length > 0 ? (
                        <div className="relative border-l-2 border-gray-200 dark:border-slate-700 ml-4 space-y-6">
                            {list.map((log) => {
                                const config = EVENT_CONFIG[log.event] || EVENT_CONFIG.updated;
                                const Icon = config.icon;

                                const oldVals = log.old_values || {};
                                const newVals = log.new_values || {};
                                const allKeys = new Set([...Object.keys(oldVals), ...Object.keys(newVals)]);
                                const changes = Array.from(allKeys).filter(key => 
                                    JSON.stringify(oldVals[key]) !== JSON.stringify(newVals[key])
                                );

                                return (
                                    <div key={log.id} className="relative pl-8">
                                        {/* Dot */}
                                        <div className={`absolute -left-[9px] top-2 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 ${config.dot}`}></div>

                                        {/* Card */}
                                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4 shadow-sm hover:shadow-md transition-shadow">
                                            {/* Header */}
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.color}`}>
                                                        <Icon className="w-3.5 h-3.5" />
                                                        {log.event.toUpperCase()}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300">
                                                        <FileText className="w-3 h-3" />
                                                        {log.subject_type}
                                                    </span>
                                                    {log.user && (
                                                        <span className="inline-flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                                                            <User className="w-3 h-3" />
                                                            {log.user.name}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                                                    <span className="flex items-center gap-1" title={log.created_at_exact}>
                                                        <Clock className="w-3.5 h-3.5" />
                                                        {log.created_at_human}
                                                    </span>
                                                    {log.ip_address && (
                                                        <span className="hidden md:flex items-center gap-1" title="IP Address">
                                                            <Globe className="w-3 h-3" />
                                                            {log.ip_address}
                                                        </span>
                                                    )}
                                                    <Link href={route('audit.logs.show', log.id)} className="text-blue-600 hover:text-blue-700" title="View Details">
                                                        <Eye className="w-4 h-4" />
                                                    </Link>
                                                </div>
                                            </div>

                                            {/* Changes */}
                                            {changes.length > 0 && log.event === 'updated' ? (
                                                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-700">
                                                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                                                        Changed Fields ({changes.length}):
                                                    </p>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                        {changes.slice(0, 6).map((key) => (
                                                            <div key={key} className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-2.5 text-xs">
                                                                <p className="font-medium text-gray-700 dark:text-gray-300 capitalize mb-1">
                                                                    {key.replace(/_/g, ' ')}
                                                                </p>
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <span className="text-red-600 dark:text-red-400 line-through bg-red-50 dark:bg-red-900/20 px-1.5 py-0.5 rounded truncate max-w-[120px]">
                                                                        {oldVals[key] === null ? 'null' : String(oldVals[key])}
                                                                    </span>
                                                                    <ArrowRight className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                                                    <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded font-medium truncate max-w-[120px]">
                                                                        {newVals[key] === null ? 'null' : String(newVals[key])}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                        {changes.length > 6 && (
                                                            <Link href={route('audit.logs.show', log.id)} className="text-xs text-blue-600 hover:underline self-center">
                                                                +{changes.length - 6} more changes →
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className="text-xs text-gray-500 dark:text-gray-400 italic mt-2">
                                                    {log.event === 'created' 
                                                        ? `${log.subject_type} was created.` 
                                                        : `${log.subject_type} was deleted.`}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <ShieldCheck className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No audit logs found</p>
                            <p className="text-sm text-gray-400 mt-1">
                                {hasActiveFilters ? 'Try adjusting your filters' : 'Activity will appear here as users make changes'}
                            </p>
                        </div>
                    )}

          
                    {logs?.last_page > 1 && (
                        <div className="flex justify-center gap-1 mt-6 pt-4 border-t border-gray-200 dark:border-slate-700">
                            {logs.links?.map((link, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true, preserveScroll: true })}
                                    disabled={!link.url}
                                    className={`px-3 py-1.5 rounded text-sm ${
                                        link.active 
                                            ? 'bg-blue-600 text-white' 
                                            : link.url 
                                                ? 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                                                : 'bg-gray-50 dark:bg-slate-800 text-gray-400 cursor-not-allowed'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}