import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, PhoneCall, CheckCircle2, Calendar, User, Mail } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import FollowUpModal from '../Partials/FollowUpModal';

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

export default function FollowUpsTab({ lead, employees = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const followUps = lead.follow_ups ?? lead.followUps ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this follow-up?')) {
            router.delete(route('crm.follow-ups.destroy', id), { preserveScroll: true });
        }
    };

    const handleComplete = (id) => {
        if (confirm('Mark this follow-up as completed?')) {
            router.post(route('crm.follow-ups.complete', id), {}, { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Follow-ups ({followUps.length})</h3>
                <Button size="sm" onClick={() => { setEditing(null); setModalOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Follow-up
                </Button>
            </div>

            {followUps.length > 0 ? (
                <div className="space-y-3">
                    {followUps.map((fu) => {
                        const TypeIcon = TYPE_ICONS[fu.follow_up_type] || PhoneCall;
                        return (
                            <div key={fu.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700 hover:border-purple-300 transition-colors">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-start gap-3 flex-1">
                                        <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex-shrink-0">
                                            <TypeIcon className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                <p className="font-medium text-gray-900 dark:text-white capitalize">
                                                    {fu.follow_up_type}
                                                </p>
                                                <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${STATUS_STYLES[fu.status]}`}>
                                                    {fu.status}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-700 dark:text-gray-300">{fu.notes}</p>
                                            {fu.outcome && (
                                                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                                                    <strong>Outcome:</strong> {fu.outcome}
                                                </p>
                                            )}
                                            <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                                                {fu.employee && (
                                                    <span className="flex items-center gap-1">
                                                        <User className="w-3 h-3" />
                                                        {fu.employee.first_name} {fu.employee.last_name}
                                                    </span>
                                                )}
                                                {fu.scheduled_at && (
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-3 h-3" />
                                                        Scheduled: {new Date(fu.scheduled_at).toLocaleString()}
                                                    </span>
                                                )}
                                                {fu.completed_at && (
                                                    <span className="flex items-center gap-1 text-emerald-600">
                                                        <CheckCircle2 className="w-3 h-3" />
                                                        Completed: {new Date(fu.completed_at).toLocaleString()}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-1 flex-shrink-0">
                                        {fu.status !== 'completed' && (
                                            <button onClick={() => handleComplete(fu.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded" title="Mark Complete">
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                        <button onClick={() => { setEditing(fu); setModalOpen(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded" title="Edit">
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button onClick={() => handleDelete(fu.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded" title="Delete">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <PhoneCall className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm font-medium">No follow-ups yet</p>
                    <p className="text-xs mt-1">Add your first follow-up for this lead.</p>
                </div>
            )}

            <FollowUpModal
                isOpen={modalOpen}
                onClose={() => { setModalOpen(false); setEditing(null); }}
                lead={lead}
                followUp={editing}
                employees={employees}
            />
        </div>
    );
}