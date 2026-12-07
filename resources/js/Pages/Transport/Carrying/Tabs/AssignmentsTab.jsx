import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Users, Pencil } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import AssignmentModal from '../Partials/AssignmentModal';
import { formatNumber } from '@/Utils/date';

const ASSIGNMENT_STATUS_COLORS = {
    assigned: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function AssignmentsTab({ carryingOperation, employees = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingAssignment, setEditingAssignment] = useState(null);  

    const assignments = carryingOperation.assignments ?? [];
    const totalCost = assignments.reduce((sum, a) => sum + Number(a.total_amount || 0), 0);

    const handleDelete = (id) => {
        if (confirm('Delete this assignment?')) {
            router.delete(route('transport.carrying.assignments.destroy', [carryingOperation.id, id]), { preserveScroll: true });
        }
    };


    const handleEdit = (assignment) => {
        setEditingAssignment(assignment);
        setModalOpen(true);
    };


    const handleCloseModal = () => {
        setModalOpen(false);
        setEditingAssignment(null);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold">Assignments ({assignments.length})</h3>
                    <p className="text-sm text-gray-500">
                        Total Labor Cost: <span className="font-bold text-purple-600">{formatNumber(totalCost, 2)}</span>
                    </p>
                </div>
                <Button size="sm" onClick={() => { setEditingAssignment(null); setModalOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Assignment
                </Button>
            </div>

            {assignments.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">Employee</th>
                                <th className="table-th">Role</th>
                                <th className="table-th text-right">Hours</th>
                                <th className="table-th text-right">Rate/Hr</th>
                                <th className="table-th text-right">Total Amount</th>
                                <th className="table-th">Status</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {assignments.map((a) => (
                                <tr key={a.id}>
                                    <td className="table-td text-sm font-medium">
                                        {a.employee?.first_name} {a.employee?.last_name}
                                    </td>
                                    <td className="table-td text-sm capitalize">{a.assignment_role}</td>
                                    <td className="table-td text-right text-sm">
                                        {a.hours_worked ? formatNumber(a.hours_worked, 2) : '—'}
                                    </td>
                                    <td className="table-td text-right text-sm">
                                        {a.rate_per_hour ? formatNumber(a.rate_per_hour, 2) : '—'}
                                    </td>
                                    <td className="table-td text-right font-medium">
                                        {formatNumber(a.total_amount, 2)}
                                    </td>
                                    <td className="table-td">
                                        <span className={`text-xs px-2 py-0.5 rounded font-medium capitalize ${ASSIGNMENT_STATUS_COLORS[a.status]}`}>
                                            {a.status?.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            {/* ADD — edit button */}
                                            <button
                                                onClick={() => handleEdit(a)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                                title="Edit assignment"
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(a.id)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                                title="Delete assignment"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No assignments recorded yet</p>
                </div>
            )}


            <AssignmentModal
                isOpen={modalOpen}
                onClose={handleCloseModal}
                carryingOperation={carryingOperation}
                employees={employees}
                assignment={editingAssignment}
            />
        </div>
    );
}