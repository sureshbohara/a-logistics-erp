import { Link } from '@inertiajs/react';
import { Pencil, Trash2, Eye, TrendingUp, Mail, Phone, Building2, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { LEAD_STATUS_OPTIONS } from '@/constants/options';

const STATUS_STYLES = {
    new:          'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    contacted:    'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    qualified:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    proposal:     'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    negotiation:  'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    won:          'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    lost:         'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function LeadsTable({ leads, onDelete, onStatusChange }) {
    const [statusDropdown, setStatusDropdown] = useState(null);

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Lead</th>
                            <th className="table-th">Contact</th>
                            <th className="table-th">Source</th>
                            <th className="table-th">Est. Value</th>
                            <th className="table-th">Assigned To</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {leads.length > 0 ? leads.map((lead) => (
                            <tr key={lead.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                                            {lead.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white text-sm">{lead.name}</div>
                                            {lead.company_name && (
                                                <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                                    <Building2 className="w-3 h-3" /> {lead.company_name}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                <td className="table-td">
                                    <div className="space-y-0.5">
                                        {lead.email && <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1"><Mail className="w-3 h-3" /> {lead.email}</div>}
                                        {lead.phone && <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1"><Phone className="w-3 h-3" /> {lead.phone}</div>}
                                    </div>
                                </td>
                                <td className="table-td text-sm capitalize text-gray-600 dark:text-gray-300">
                                    {lead.source?.replace(/_/g, ' ') || '—'}
                                </td>
                                <td className="table-td text-sm font-medium text-gray-900 dark:text-white">
                                    {lead.estimated_value 
                                        ? `${lead.currency?.code || ''} ${Number(lead.estimated_value).toLocaleString()}`
                                        : '—'}
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                    {lead.assigned_to 
                                        ? `${lead.assigned_to.first_name || ''} ${lead.assigned_to.last_name || ''}`.trim()
                                        : '—'}
                                </td>


                                <td className="table-td relative absolute">
                                    <button
                                        onClick={() => setStatusDropdown(statusDropdown === lead.id ? null : lead.id)}
                                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[lead.status] || STATUS_STYLES.new}`}
                                    >
                                        {lead.status} <ChevronDown className="w-3 h-3" />
                                    </button>
                                    {statusDropdown === lead.id && (
                                        <div className="absolute top-full left-0 mt-1 w-40 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 py-1 z-20">
                                            {LEAD_STATUS_OPTIONS.map(s => (
                                                <button
                                                    key={s.value}
                                                    onClick={() => {
                                                        onStatusChange(lead.id, s.value);
                                                        setStatusDropdown(null);
                                                    }}
                                                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 ${
                                                        s.value === lead.status ? 'font-semibold text-emerald-600' : 'text-gray-700 dark:text-gray-300'
                                                    }`}
                                                >
                                                    {s.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </td>


                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('crm.leads.show', lead.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800 transition-colors">
                                            <Eye className="w-3.5 h-3.5" />
                                        </Link>
                                        <Link href={route('crm.leads.edit', lead.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors">
                                            <Pencil className="w-3.5 h-3.5" />
                                        </Link>
                                        <button onClick={() => onDelete(lead.id, lead.name)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="7" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                    <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm font-medium">No leads found</p>
                                    <p className="text-xs mt-1">Add your first lead to get started.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}