import React, { useState, useEffect, useRef } from 'react';
import { Link } from '@inertiajs/react';
import {
    Pencil,
    Trash2,
    Eye,
    FileSpreadsheet,
    User,
    Calendar,
    ArrowRight,
    ChevronDown,
    Briefcase,
} from 'lucide-react';

import { QUOTATION_STATUS_OPTIONS } from '@/constants/options';
import { formatDate } from '@/Utils/date';

const STATUS_STYLES = {
    draft:     'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    sent:      'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    accepted:  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rejected:  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    expired:   'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    converted: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
};

const SHIPMENT_MODE_LABELS = {
    air: 'Air',
    sea: 'Sea',
    land: 'Land',
    multimodal: 'Multimodal',
};

export default function QuotationsTable({ quotations, onDelete, onStatus }) {
    const [statusDropdown, setStatusDropdown] = useState(null);
    const dropdownRef = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setStatusDropdown(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Quotation #</th>
                            <th className="table-th">Customer</th>
                            <th className="table-th">Service</th>
                            <th className="table-th">Route</th>
                            <th className="table-th text-right">Amount</th>
                            <th className="table-th">Valid Until</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {quotations.length > 0 ? (
                            quotations.map((q) => (
                                <tr
                                    key={q.id}
                                    className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors"
                                >
                                    {/* Quotation Number */}
                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex-shrink-0">
                                                <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm text-gray-900 dark:text-white font-mono">
                                                    {q.quotation_number}
                                                </p>
                                                <p className="text-xs text-gray-500 flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {formatDate(q.quotation_date)}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Customer */}
                                    <td className="table-td">
                                        {q.customer ? (
                                            <div className="flex items-center gap-2">
                                                <div className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex-shrink-0">
                                                    <User className="w-3.5 h-3.5 text-emerald-600" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {q.customer.company_name || q.customer.contact_person}
                                                    </p>
                                                    <p className="text-xs text-gray-500 font-mono">
                                                        {q.customer.customer_code}
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-400">—</span>
                                        )}
                                    </td>

                                    {/* Service */}
                                    <td className="table-td">
                                        <p className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                                            {q.service_type?.replace(/_/g, ' ')}
                                        </p>
                                        {q.shipment_mode && (
                                            <p className="text-xs text-gray-500">
                                                {SHIPMENT_MODE_LABELS[q.shipment_mode] || q.shipment_mode}
                                            </p>
                                        )}
                                    </td>

                                    {/* Route */}
                                    <td className="table-td">
                                        <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center">
                                            <span className="font-mono">
                                                {q.origin_location?.location_code || '—'}
                                            </span>
                                            <ArrowRight className="w-3 h-3 mx-1 flex-shrink-0 text-gray-400" />
                                            <span className="font-mono">
                                                {q.destination_location?.location_code || '—'}
                                            </span>
                                        </div>
                                    </td>

                                    {/* Amount */}
                                    <td className="table-td text-right">
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                            {q.currency?.code || 'USD'}{' '}
                                            {Number(q.total_amount || 0).toLocaleString('en-US', {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}
                                        </p>
                                    </td>

                                    {/* Valid Until */}
                                    <td className="table-td">
                                        {q.valid_until ? (
                                            <span className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1">
                                                <Calendar className="w-3 h-3 flex-shrink-0" />
                                                {formatDate(q.valid_until)}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-400">—</span>
                                        )}
                                    </td>

                                    {/* Status */}
                                    <td className="table-td relative" ref={statusDropdown === q.id ? dropdownRef : null}>
                                        <button
                                            onClick={() =>
                                                setStatusDropdown(statusDropdown === q.id ? null : q.id)
                                            }
                                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize transition-colors ${STATUS_STYLES[q.status] || STATUS_STYLES.draft}`}
                                        >
                                            {q.status?.replace(/_/g, ' ')}
                                            <ChevronDown className="w-3 h-3" />
                                        </button>

                                        {statusDropdown === q.id && (
                                            <div className="absolute top-full left-0 mt-1 w-44 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-gray-200 dark:border-slate-700 py-1 z-50">
                                                {QUOTATION_STATUS_OPTIONS.map((s) => (
                                                    <button
                                                        key={s.value}
                                                        onClick={() => {
                                                            onStatus(q.id, s.value);
                                                            setStatusDropdown(null);
                                                        }}
                                                        className={`w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
                                                            s.value === q.status
                                                                ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                                                                : 'text-gray-700 dark:text-gray-300'
                                                        }`}
                                                    >
                                                        {s.label}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </td>

                                    {/* Actions */}
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-1.5">
                                            {/* View */}
                                            <Link
                                                href={route('crm.customer-quotations.show', q.id)}
                                                className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800 transition-colors"
                                                title="View"
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                            </Link>

                                            {/* View Job (if converted) */}
                                            {q.converted_job_id && (
                                                <Link
                                                    href={route('jobs.show', q.converted_job_id)}
                                                    className="p-1.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded border border-purple-200 dark:border-purple-800 transition-colors"
                                                    title="View Job"
                                                >
                                                    <Briefcase className="w-3.5 h-3.5" />
                                                </Link>
                                            )}

                                            {/* Edit / Delete — not when converted */}
                                            {q.status !== 'converted' && !q.converted_job_id && (
                                                <>
                                                    <Link
                                                        href={route('crm.customer-quotations.edit', q.id)}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5" />
                                                    </Link>

                                                    <button
                                                        onClick={() => onDelete(q.id, q.quotation_number)}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan="8"
                                    className="px-4 py-12 text-center text-gray-500 dark:text-gray-400"
                                >
                                    <FileSpreadsheet className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm font-medium">No quotations found</p>
                                    <p className="text-xs mt-1">
                                        Create your first quotation to get started.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}