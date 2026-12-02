import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Building2 } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import BranchesTable from './Table';

export default function BranchesIndex({ branches, managers }) {
    const [search, setSearch] = useState('');
    const list = branches?.data ?? (Array.isArray(branches) ? branches : []);
    
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(b => b.branch_name?.toLowerCase().includes(term) || b.branch_code?.toLowerCase().includes(term));
    }, [list, search]);

    const handleDelete = (id, name) => {
        if (confirm(`Delete branch "${name}"?`)) {
            router.delete(route('organization.branches.destroy', id), { preserveScroll: true });
        }
    };

 
    const handleStatus = (id, currentStatus) => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
        router.post(route('organization.branches.status', id), { 
            status: newStatus 
        }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Branches">
            <Head title="Branches" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb title="Organization" subTitle="Branches" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') }, 
                        { label: 'Organization & HR', href: route('organization.branches.index') }
                    ]} />
                    
                    <a href={route('organization.branches.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Add Branch
                        </Button>
                    </a>
                </div>
                
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by name or code..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>
                
                <BranchesTable branches={filtered} onDelete={handleDelete} onStatus={handleStatus} />
            </div>
        </AppLayout>
    );
}