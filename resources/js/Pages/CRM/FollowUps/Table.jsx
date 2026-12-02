import { Pencil, Trash2, CheckCircle2, PhoneCall, Mail, User, Calendar, Building2, Users } from 'lucide-react';

const STATUS_STYLES = {
    pending:     'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    completed:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled:   'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    rescheduled: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
};

const TYPE_ICONS = {
    call:    PhoneCall,
    email:   Mail,
    meeting: User,
    visit:   User,
};

export default function FollowUpsTable({ followUps, onEdit, onDelete, onComplete }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Type</th>
                            <th className="table-th">Lead / Customer</th>
                            <th className="table-th">Employee</th>
                            <th className="table-th">Notes</th>
                            <th className="table-th">Scheduled</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {followUps.length > 0 ? followUps.map((fu) => {
                            const TypeIcon = TYPE_ICONS[fu.follow_up_type] || PhoneCall;
                            const target = fu.lead?.name || fu.customer?.company_name || fu.customer?.contact_person || '—';

                            return (
                                <tr key={fu.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td className="table-td">
                                        <span className="inline-flex items-center gap-1.5 text-sm capitalize text-gray-700 dark:text-gray-300">
                                            <TypeIcon className="w-4 h-4 text-purple-600" />
                                            {fu.follow_up_type}
                                        </span>
                                    </td>
                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            {fu.lead ? (
                                                <>
                                                    <Building2 className="w-4 h-4 text-blue-500" />
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900 dark:text-white">{fu.lead.name}</p>
                                                        <p className="text-xs text-gray-500">Lead</p>
                                                    </div>
                                                </>
                                            ) : fu.customer ? (
                                                <>
                                                    <Users className="w-4 h-4 text-emerald-500" />
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {fu.customer.company_name || fu.customer.contact_person}
                                                        </p>
                                                        <p className="text-xs text-gray-500">Customer</p>
                                                    </div>
                                                </>
                                            ) : <span className="text-xs text-gray-400">—</span>}
                                        </div>
                                    </td>
                                    <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                        {fu.employee ? `${fu.employee.first_name} ${fu.employee.last_name}` : '—'}
                                    </td>
                                    <td className="table-td">
                                        <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2 max-w-xs">{fu.notes}</p>
                                        {fu.outcome && (
                                            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                                                <strong>→</strong> {fu.outcome}
                                            </p>
                                        )}
                                    </td>
                                    <td className="table-td text-xs text-gray-600 dark:text-gray-300">
                                        {fu.scheduled_at ? (
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(fu.scheduled_at).toLocaleString('en-US', {
                                                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                                })}
                                            </span>
                                        ) : '—'}
                                    </td>
                                    <td className="table-td">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[fu.status] || STATUS_STYLES.pending}`}>
                                            {fu.status}
                                        </span>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {fu.status !== 'completed' && (
                                                <button onClick={() => onComplete(fu.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800 transition-colors" title="Mark Complete">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                            <button onClick={() => onEdit(fu)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors" title="Edit">
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button onClick={() => onDelete(fu.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors" title="Delete">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan="7" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                    <PhoneCall className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm font-medium">No follow-ups found</p>
                                    <p className="text-xs mt-1">Add your first follow-up to get started.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}