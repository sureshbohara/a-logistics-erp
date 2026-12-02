import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Filter, X, Clock } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import AttendancesTable from './Table';
import AttendanceFormModal from './FormModal';

export default function AttendancesIndex({
    attendances, employees = [], todayShift = null, filters = {},
}) {
    const [employeeId, setEmployeeId] = useState(filters.employee_id ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [fromDate, setFromDate] = useState(filters.from_date ?? '');
    const [toDate, setToDate] = useState(filters.to_date ?? '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = attendances?.data ?? (Array.isArray(attendances) ? attendances : []);

    const applyServerFilter = () => {
        router.get(route('hr.attendances.index'), {
            employee_id: employeeId || undefined,
            status: status || undefined,
            from_date: fromDate || undefined,
            to_date: toDate || undefined,
        }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const resetFilters = () => {
        setEmployeeId(''); setStatus(''); setFromDate(''); setToDate('');
        router.get(route('hr.attendances.index'), {}, { preserveState: true, preserveScroll: true });
    };

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (a) => { setEditing(a); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, label) => {
        if (confirm(`Delete attendance: "${label}"?`)) {
            router.delete(route('hr.attendances.destroy', { attendance: id }), { preserveScroll: true });
        }
    };

    const hasFilter = employeeId || status || fromDate || toDate;


    const shiftText = todayShift
        ? todayShift.is_working_day
            ? `Today's shift: ${todayShift.start_time?.slice(0, 5)} – ${todayShift.end_time?.slice(0, 5)}${todayShift.is_half_day ? ' (Half Day)' : ''}`
            : 'Today is a non-working day'
        : null;

    return (
        <AppLayout title="Attendance">
            <Head title="Attendance" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="HR" subTitle="Attendance" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Organization & HR', href: route('hr.attendances.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Mark Attendance
                    </Button>
                </div>

           
                {shiftText && (
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${
                        todayShift?.is_working_day
                            ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                            : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-400'
                    }`}>
                        <Clock className="w-4 h-4 shrink-0" />
                        <span>{shiftText}</span>
                    </div>
                )}

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                        <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="inputClass">
                            <option value="">All Employees</option>
                            {employees.map((e) => (
                                <option key={e.id} value={e.id}>
                                    {e.first_name} {e.last_name} ({e.employee_code})
                                </option>
                            ))}
                        </select>

                        <select value={status} onChange={(e) => setStatus(e.target.value)} className="inputClass">
                            <option value="">All Status</option>
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                            <option value="leave">Leave</option>
                            <option value="holiday">Holiday</option>
                            <option value="half_day">Half Day</option>
                            <option value="late">Late</option>
                            <option value="remote">Remote</option>
                        </select>

                        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)}
                            className="inputClass" placeholder="From" />

                        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)}
                            className="inputClass" placeholder="To" />

                        <div className="flex gap-2">
                            <Button variant="secondary" onClick={applyServerFilter} title="Apply">
                                <Filter className="w-4 h-4" />
                            </Button>
                            {hasFilter && (
                                <Button variant="secondary" onClick={resetFilters} title="Reset">
                                    <X className="w-4 h-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <AttendancesTable attendances={list} onDelete={handleDelete} onEdit={handleEdit} />

                <AttendanceFormModal isOpen={isModalOpen} onClose={handleClose}
                    editing={editing} onSuccess={handleSuccess}
                    employees={employees} todayShift={todayShift} />
            </div>
        </AppLayout>
    );
}