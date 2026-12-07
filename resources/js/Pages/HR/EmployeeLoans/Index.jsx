import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Banknote } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import EmployeeLoanFormModal from './Partials/EmployeeLoanFormModal';
import EmployeeLoansTable from './Table';

export default function EmployeeLoansIndex({ loans, employees = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);

    const list = loans?.data ?? (Array.isArray(loans) ? loans : []);

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._loanSearch);
        window._loanSearch = setTimeout(() => {
            router.get(route('hr.employee-loans.index'), {
                search: value,
                status,
            }, { preserveState: true, preserveScroll: true });
        }, 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete loan "${number}"?`)) {
            router.delete(route('hr.employee-loans.destroy', id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Employee Loans">
            <Head title="Employee Loans" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="HR"
                        subTitle="Employee Loans"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'HR', href: route('hr.employee-loans.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={() => setModalOpen(true)}>
                        <Plus className="w-4 h-4 mr-1.5" /> New Loan
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search loan number..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10"
                            />
                        </div>
                        <select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                router.get(route('hr.employee-loans.index'), {
                                    search,
                                    status: e.target.value,
                                }, { preserveState: true, preserveScroll: true });
                            }}
                            className="inputClass"
                        >
                            <option value="">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                <EmployeeLoansTable loans={list} onDelete={handleDelete} />

                <EmployeeLoanFormModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    employees={employees}
                />
            </div>
        </AppLayout>
    );
}