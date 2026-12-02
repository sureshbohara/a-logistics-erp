
import { useState } from 'react';
import { router } from '@inertiajs/react';
import {
    Plus,
    Pencil,
    Trash2,
    Users,
    CalendarDays,
} from 'lucide-react';

import Button from '@/Components/Shared/Button';
import AssignmentModal from '../Partials/AssignmentModal';
import { formatDate, formatDisplayDate } from '@/utils/date';

const STATUS_STYLES = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',

    in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',

    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',

    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const STATUS_LABELS = {
    pending: 'Pending',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
};

export default function AssignmentsTab({
    job,
    employees = [],
    departments = [],
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const assignments = job.assignments ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this assignment?')) {
            router.delete(
                route('jobs.assignments.destroy', [job.id, id]),
                {
                    preserveScroll: true,
                }
            );
        }
    };

    const handleAdd = () => {
        setEditing(null);
        setModalOpen(true);
    };

    const handleEdit = (assignment) => {
        setEditing(assignment);
        setModalOpen(true);
    };

    const handleClose = () => {
        setModalOpen(false);
        setEditing(null);
    };

    return (
        <div className="space-y-4">

            {/* Header */}
            <div className="flex justify-between items-center">

                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Assignments ({assignments.length})
                </h3>

                <Button size="sm" onClick={handleAdd}>
                    <Plus className="w-4 h-4 mr-1.5" />
                    Add Assignment
                </Button>

            </div>

            {/* Assignment List */}
            {assignments.length > 0 ? (

                <div className="space-y-3">

                    {assignments.map((a) => {

                        const dueDate = a.due_date
                            ? formatDisplayDate(formatDate(a.due_date))
                            : null;

                        return (
                            <div
                                key={a.id}
                                className="p-4 rounded-lg border border-gray-200 dark:border-slate-700"
                            >

                                <div className="flex justify-between items-start">

                                    {/* Assignment Details */}
                                    <div className="flex items-start gap-3">

                                        <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                            <Users className="w-4 h-4 text-blue-600" />
                                        </div>

                                        <div className="space-y-1">

                                            {/* Employee and Status */}
                                            <div className="flex items-center gap-2 flex-wrap">

                                                <p className="font-medium text-gray-900 dark:text-white">
                                                    {a.employee?.first_name || ''}
                                                    {' '}
                                                    {a.employee?.last_name || ''}
                                                </p>

                                                <span
                                                    className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                                                        STATUS_STYLES[a.status] ||
                                                        'bg-gray-100 text-gray-600'
                                                    }`}
                                                >
                                                    {STATUS_LABELS[a.status] || a.status}
                                                </span>

                                            </div>

                                            {/* Department and Type */}
                                            <p className="text-xs text-gray-500">
                                                {a.department?.department_name || '—'}
                                                {' • '}
                                                {a.assignment_type}
                                            </p>

                                            {/* Due Date */}
                                            {dueDate && (
                                                <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                                                    <CalendarDays className="w-3.5 h-3.5" />
                                                    <span>
                                                        Due: {dueDate}
                                                    </span>
                                                </div>
                                            )}

                                            {/* Remarks */}
                                            {a.remarks && (
                                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                                    {a.remarks}
                                                </p>
                                            )}

                                        </div>

                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-1">

                                        <button
                                            type="button"
                                            onClick={() => handleEdit(a)}
                                            title="Edit Assignment"
                                            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleDelete(a.id)}
                                            title="Delete Assignment"
                                            className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>

                                    </div>

                                </div>

                            </div>
                        );
                    })}

                </div>

            ) : (

               
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">

                    <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />

                    <p className="text-sm font-medium">
                        No assignments yet
                    </p>

                    <p className="text-xs mt-1">
                        Add your first assignment to get started.
                    </p>

                </div>

            )}

      
            <AssignmentModal
                isOpen={modalOpen}
                onClose={handleClose}
                job={job}
                assignment={editing}
                employees={employees}
                departments={departments}
            />

        </div>
    );
}
