import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';

import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import TenantsTable from './TenantsTable';

export default function TenantsIndex({ tenants }) {
    const [search, setSearch] = useState('');

    const tenantList = tenants?.data ?? (Array.isArray(tenants) ? tenants : []);

    const filteredTenants = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return tenantList;
        
        return tenantList.filter(tenant => 
            tenant.name?.toLowerCase().includes(term) ||
            tenant.code?.toLowerCase().includes(term) ||
            tenant.email?.toLowerCase().includes(term)
        );
    }, [tenantList, search]);

 
    const handleStatusChange = (id, currentStatus) => {
        const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
        router.post(route('tenants.status', id), { status: nextStatus }, { preserveScroll: true });
    };


    const handleDelete = (id, name) => {
        if (confirm(`Are you sure you want to delete tenant "${name}"?\n\nThis action cannot be undone.`)) {
            router.delete(route('tenants.destroy', id), { preserveScroll: true });
        }
    };

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard') },
        { label: 'Tenants', href: route('tenants.index') },
    ];

    return (
        <AppLayout title="Tenants">
            <Head title="Tenant Management" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle="Tenants" breadcrumbItems={breadcrumbItems} />
                    <Link href={route('tenants.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Add New Tenant
                        </Button>
                    </Link>
                </div>

    
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name, code or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <TenantsTable
                    tenants={filteredTenants}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDelete}
                />
            </div>
        </AppLayout>
    );
}