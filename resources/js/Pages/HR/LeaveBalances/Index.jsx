import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Filter, X } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import LeaveBalancesTable from './Table';
import LeaveBalanceFormModal from './FormModal';

export default function LeaveBalancesIndex({ balances, employees = [], leaveTypes = [], filters = {} }) {
    const [employeeId, setEmployeeId] = useState(filters.employee_id ?? '');
    const [leaveTypeId, setLeaveTypeId] = useState(filters.leave_type_id ?? '');
    const [year, setYear] = useState(filters.year ?? new Date().getFullYear());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = balances?.data ?? (Array.isArray(balances) ? balances : []);

    const applyFilter = () => {
        router.get(route('hr.leave-balances.index'), {
            employee_id: employeeId || undefined,
            leave_type_id: leaveTypeId || undefined,
            year: year || undefined,
        }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const resetFilters = () => {
        setEmployeeId(''); setLeaveTypeId(''); setYear(new Date().getFullYear());
        router.get(route('hr.leave-balances.index'), {}, { preserveState: true, preserveScroll: true });
    };

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (b) => { setEditing(b); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, label) => {
        if (confirm(`Delete leave balance: "${label}"?`)) {
            router.delete(route('hr.leave-balances.destroy', { leave_balance: id }), { preserveScroll: true });
        }
    };

    const hasFilter = employeeId || leaveTypeId || year !== new Date().getFullYear();

    return (
        <AppLayout title="Leave Balances">
            <Head title="Leave Balances" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="HR" subTitle="Leave Balances" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Organization & HR', href: route('hr.leave-balances.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Balance
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                        <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="inputClass">
                            <option value="">All Employees</option>
                            {employees.map((e) => (
                                <option key={e.id} value={e.id}>{e.first_name} {e.last_name} ({e.employee_code})</option>
                            ))}
                        </select>
                        <select value={leaveTypeId} onChange={(e) => setLeaveTypeId(e.target.value)} className="inputClass">
                            <option value="">All Leave Types</option>
                            {leaveTypes.map((lt) => (
                                <option key={lt.id} value={lt.id}>{lt.leave_name}</option>
                            ))}
                        </select>
                        <input type="number" value={year} onChange={(e) => setYear(e.target.value)}
                            className="inputClass" placeholder="Year" min="2000" max="2100" />
                        <div className="flex gap-2 lg:col-span-2">
                            <Button variant="secondary" onClick={applyFilter} title="Apply">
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

                <LeaveBalancesTable balances={list} onDelete={handleDelete} onEdit={handleEdit} />

                <LeaveBalanceFormModal isOpen={isModalOpen} onClose={handleClose}
                    editing={editing} onSuccess={handleSuccess}
                    employees={employees} leaveTypes={leaveTypes} />
            </div>
        </AppLayout>
    );
}