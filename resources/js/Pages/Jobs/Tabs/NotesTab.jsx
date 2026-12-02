import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, ClipboardList, Pin } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import NoteModal from '../Partials/NoteModal';

export default function NotesTab({ job, employees = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const notes = job.notes ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this note?')) {
            router.delete(route('jobs.notes.destroy', [job.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Notes ({notes.length})</h3>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Note
                </Button>
            </div>

            {notes.length > 0 ? (
                <div className="space-y-3">
                    {notes.map((note) => (
                        <div key={note.id} className={`p-4 rounded-lg border ${note.is_pinned ? 'bg-amber-50 border-amber-300 dark:bg-amber-900/20' : 'bg-gray-50 dark:bg-slate-700/40 border-gray-200 dark:border-slate-700'}`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        {note.is_pinned && <Pin className="w-3 h-3 text-amber-600" />}
                                        <span className="text-xs font-semibold text-blue-600">{note.note_type}</span>
                                        {note.is_internal && <span className="text-[10px] bg-gray-200 px-1.5 py-0.5 rounded">INTERNAL</span>}
                                    </div>
                                    <p className="text-sm whitespace-pre-line">{note.note}</p>
                                    <p className="text-xs text-gray-500 mt-2">
                                        By {note.employee?.first_name} {note.employee?.last_name}
                                    </p>
                                </div>
                                <button onClick={() => handleDelete(note.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No notes yet</p>
                </div>
            )}

            <NoteModal isOpen={modalOpen} onClose={() => setModalOpen(false)} job={job} employees={employees} />
        </div>
    );
}