import React, { useState, useMemo } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import BranchTransfersTable from './Table';

export default function BranchTransfersIndex({ transfers, branches }) {
    const [search, setSearch] = useState('');
    
    const list = transfers?.data ?? (Array.isArray(transfers) ? transfers : []);

    const filtered = useMemo(() => {
        return list.filter(t => {
            return t.transfer_number?.toLowerCase().includes(search.toLowerCase()) || 
                   t.from_branch?.branch_name?.toLowerCase().includes(search.toLowerCase()) ||
                   t.to_branch?.branch_name?.toLowerCase().includes(search.toLowerCase());
        });
    }, [list, search]);

    const handleDelete = (id, number) => {
        if (confirm(`Delete transfer request "${number}"?`)) {
            router.delete(route('organization.branch-transfers.destroy', id), { preserveScroll: true });
        }
    };

    const handleApprove = (id) => {
        if (confirm('Are you sure you want to approve this transfer?')) {
            router.post(route('organization.branch-transfers.approve', id), {}, { preserveScroll: true });
        }
    };

    const handleReceive = (id) => {
        if (confirm('Confirm receipt of this transfer?')) {
            router.post(route('organization.branch-transfers.receive', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Branch Transfers">
            <Head title="Branch Transfers" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Organization" subTitle="Branch Transfers" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Organization & HR', href: route('organization.branch-transfers.index') }
                    ]} />
                    <Link href={route('organization.branch-transfers.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Transfer
                        </Button>
                    </Link>
                </div>

             
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by transfer number or branch..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>

                <BranchTransfersTable 
                    transfers={filtered} 
                    onDelete={handleDelete} 
                    onApprove={handleApprove} 
                    onReceive={handleReceive} 
                />
            </div>
        </AppLayout>
    );
}