import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, CheckCircle } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import ChecklistModal from '../Partials/ChecklistModal';

const STATUS_STYLES = {
    pending:     'bg-gray-100 text-gray-700',
    in_progress: 'bg-blue-100 text-blue-700',
    completed:   'bg-emerald-100 text-emerald-700',
    skipped:     'bg-amber-100 text-amber-700',
};

export default function ChecklistsTab({ job, departments = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const checklists = job.checklists ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this checklist?')) {
            router.delete(route('jobs.checklists.destroy', [job.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Checklists ({checklists.length})</h3>
                <Button size="sm" onClick={() => { setEditing(null); setModalOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Checklist
                </Button>
            </div>

            {checklists.length > 0 ? (
                <div className="space-y-3">
                    {checklists.map((c) => (
                        <div key={c.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                            <div className="flex justify-between items-start">
                                <div className="flex items-start gap-3">
                                    <div className={`p-2 rounded-lg ${c.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-gray-100 dark:bg-slate-700'}`}>
                                        <CheckCircle className={`w-4 h-4 ${c.status === 'completed' ? 'text-emerald-600' : 'text-gray-400'}`} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="font-medium text-sm">{c.checklist_name}</p>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${STATUS_STYLES[c.status]}`}>{c.status}</span>
                                            {c.is_required && <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded">REQUIRED</span>}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-0.5">{c.department?.department_name}</p>
                                        {c.completed_by && c.completed_at && (
                                            <p className="text-xs text-emerald-600 mt-1">
                                                Done by {c.completed_by.first_name} on {new Date(c.completed_at).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => { setEditing(c); setModalOpen(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded">
                                        <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button onClick={() => handleDelete(c.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No checklists yet</p>
                </div>
            )}

            <ChecklistModal
                isOpen={modalOpen}
                onClose={() => { setModalOpen(false); setEditing(null); }}
                job={job}
                checklist={editing}
                departments={departments}
            />
        </div>
    );
}