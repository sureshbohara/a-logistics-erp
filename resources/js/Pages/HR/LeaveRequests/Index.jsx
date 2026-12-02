import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Filter, X } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import LeaveRequestsTable from './Table';
import LeaveRequestFormModal from './FormModal';
import ApprovalModal from './ApprovalModal';

export default function LeaveRequestsIndex({
    leaveRequests,
    employees = [],
    leaveTypes = [],
    filters = {},
    workingHours = [],
    holidays = [],
}) {
    const [search, setSearch] = useState('');
    const [employeeId, setEmployeeId] = useState(filters.employee_id ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [leaveTypeId, setLeaveTypeId] = useState(filters.leave_type_id ?? '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [approval, setApproval] = useState({ isOpen: false, action: null, request: null });

    const list = leaveRequests?.data ?? (Array.isArray(leaveRequests) ? leaveRequests : []);

    const filtered = useMemo(() => {
        const term = search.toLowerCase().trim();
        return list.filter((l) => {
            if (!term) return true;
            const name = `${l.employee?.first_name ?? ''} ${l.employee?.last_name ?? ''}`.toLowerCase();
            const code = (l.employee?.employee_code ?? '').toLowerCase();
            return name.includes(term) || code.includes(term);
        });
    }, [list, search]);

    const applyServerFilter = () => {
        router.get(route('hr.leave-requests.index'), {
            employee_id: employeeId || undefined,
            status: status || undefined,
            leave_type_id: leaveTypeId || undefined,
        }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const resetFilters = () => {
        setEmployeeId('');
        setStatus('');
        setLeaveTypeId('');
        router.get(route('hr.leave-requests.index'), {}, { preserveState: true, preserveScroll: true });
    };

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (l) => { setEditing(l); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, label) => {
        if (confirm(`Delete leave request: "${label}"?`)) {
            router.delete(route('hr.leave-requests.destroy', { leave_request: id }), {
                preserveScroll: true,
            });
        }
    };

    const openApprove = (req) => setApproval({ isOpen: true, action: 'approve', request: req });
    const openReject  = (req) => setApproval({ isOpen: true, action: 'reject',  request: req });
    const closeApproval = () => setApproval({ isOpen: false, action: null, request: null });

    const hasFilter = employeeId || status || leaveTypeId;

    return (
        <AppLayout title="Leave Management">
            <Head title="Leave Management" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="HR" subTitle="Leave Management" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Organization & HR', href: route('hr.leave-requests.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> New Leave Request
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                        <div className="relative lg:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search employee..."
                                value={search} onChange={(e) => setSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>

                        <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="inputClass">
                            <option value="">All Employees</option>
                            {employees.map((e) => (
                                <option key={e.id} value={e.id}>
                                    {e.first_name} {e.last_name} ({e.employee_code})
                                </option>
                            ))}
                        </select>

                        <select value={leaveTypeId} onChange={(e) => setLeaveTypeId(e.target.value)} className="inputClass">
                            <option value="">All Leave Types</option>
                            {leaveTypes.map((lt) => (
                                <option key={lt.id} value={lt.id}>{lt.leave_name}</option>
                            ))}
                        </select>

                        <div className="flex gap-2">
                            <select value={status} onChange={(e) => setStatus(e.target.value)} className="inputClass flex-1">
                                <option value="">All Status</option>
                                <option value="draft">Draft</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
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

                <LeaveRequestsTable
                    leaveRequests={filtered}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                    onApprove={openApprove}
                    onReject={openReject}
                />

                <LeaveRequestFormModal
                    isOpen={isModalOpen}
                    onClose={handleClose}
                    editing={editing}
                    onSuccess={handleSuccess}
                    employees={employees}
                    leaveTypes={leaveTypes}
                    workingHours={workingHours}
                    holidays={holidays}
                />

                <ApprovalModal
                    isOpen={approval.isOpen}
                    onClose={closeApproval}
                    action={approval.action}
                    request={approval.request}
                />
            </div>
        </AppLayout>
    );
}