import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Receipt } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReimbursementFormModal from './Partials/ReimbursementFormModal';
import ReimbursementsTable from './Table';

export default function ReimbursementsIndex({ reimbursements, employees = [], currencies = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);

    const list = reimbursements?.data ?? (Array.isArray(reimbursements) ? reimbursements : []);

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._reimbursementSearch);
        window._reimbursementSearch = setTimeout(() => {
            router.get(route('hr.reimbursements.index'), {
                search: value,
                status,
            }, { preserveState: true, preserveScroll: true });
        }, 300);
    };

    const handleApprove = (id) => {
        if (confirm('Approve this reimbursement?')) {
            router.post(route('hr.reimbursements.approve', id), {}, { preserveScroll: true });
        }
    };

    const handleReject = (id) => {
        if (confirm('Reject this reimbursement?')) {
            router.post(route('hr.reimbursements.reject', id), {}, { preserveScroll: true });
        }
    };

    const handleDelete = (id) => {
        if (confirm('Delete this reimbursement?')) {
            router.delete(route('hr.reimbursements.destroy', id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Reimbursements">
            <Head title="Reimbursements" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="HR"
                        subTitle="Reimbursements"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'HR', href: route('hr.reimbursements.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={() => setModalOpen(true)}>
                        <Plus className="w-4 h-4 mr-1.5" /> New Reimbursement
                    </Button>
                </div>

                {/* Search & Filter Section */}
                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search reimbursement number..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10"
                            />
                        </div>
                        <select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                router.get(route('hr.reimbursements.index'), {
                                    search,
                                    status: e.target.value,
                                }, { preserveState: true, preserveScroll: true });
                            }}
                            className="inputClass"
                        >
                            <option value="">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="paid">Paid</option>
                        </select>
                    </div>
                </div>

                <ReimbursementsTable
                    reimbursements={list}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onDelete={handleDelete}
                />

                <ReimbursementFormModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    employees={employees}
                    currencies={currencies}
                />
            </div>
        </AppLayout>
    );
}