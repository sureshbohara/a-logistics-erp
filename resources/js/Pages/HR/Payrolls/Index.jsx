
import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';

import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import PayrollFormModal from './Partials/PayrollFormModal';
import PayrollsTable from './Table';

export default function PayrollsIndex({
    payrolls,
    filters = {},
    branches = [],
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);

    const list = payrolls?.data ??
        (Array.isArray(payrolls) ? payrolls : []);

    const handleSearch = (value) => {
        setSearch(value);

        clearTimeout(window._paySearch);

        window._paySearch = setTimeout(() => {
            router.get(
                route('hr.payrolls.index'),
                {
                    search: value,
                    status,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                }
            );
        }, 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete payroll "${number}"?`)) {
            router.delete(
                route('hr.payrolls.destroy', id),
                {
                    preserveScroll: true,
                }
            );
        }
    };

    const handleStatusChange = (value) => {
        setStatus(value);

        router.get(
            route('hr.payrolls.index'),
            {
                search,
                status: value,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    return (
        <AppLayout title="Payroll">
            <Head title="Payroll" />

            <div className="space-y-3">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb
                        title="HR"
                        subTitle="Payroll"
                        breadcrumbItems={[
                            {
                                label: 'Dashboard',
                                href: route('dashboard'),
                            },
                            {
                                label: 'HR',
                                href: route('hr.payrolls.index'),
                            },
                        ]}
                    />

                    <Button
                        variant="primary"
                        size="md"
                        onClick={() => setModalOpen(true)}
                    >
                        <Plus className="w-4 h-4 mr-1.5" />
                        New Payroll Run
                    </Button>
                </div>

                {/* Filters */}
                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

                        {/* Search */}
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                            <input
                                type="text"
                                placeholder="Search payroll number..."
                                value={search}
                                onChange={(e) =>
                                    handleSearch(e.target.value)
                                }
                                className="inputClass pl-10"
                            />
                        </div>

                        {/* Status */}
                        <select
                            value={status}
                            onChange={(e) =>
                                handleStatusChange(e.target.value)
                            }
                            className="inputClass"
                        >
                            <option value="">All Statuses</option>
                            <option value="draft">Draft</option>
                            <option value="processing">Processing</option>
                            <option value="processed">Processed</option>
                            <option value="paid">Paid</option>
                            <option value="cancelled">Cancelled</option>
                        </select>

                    </div>
                </div>

      
                <PayrollsTable
                    payrolls={list}
                    onDelete={handleDelete}
                />

              
                <PayrollFormModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    branches={branches}
                />

            </div>
        </AppLayout>
    );
}
