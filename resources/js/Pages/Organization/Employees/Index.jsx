import React, { useState, useMemo } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { Plus, Search, Users, FileText } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import EmployeesTable from './Table';

export default function EmployeesIndex({ employees }) {
    const [search, setSearch] = useState('');
    
    const list = employees?.data ?? (Array.isArray(employees) ? employees : []);

    const filtered = useMemo(() => {
        return list.filter(e => {
            const fullName = `${e.first_name} ${e.last_name}`.toLowerCase();
            return fullName.includes(search.toLowerCase()) || 
                   e.employee_code?.toLowerCase().includes(search.toLowerCase()) ||
                   e.email?.toLowerCase().includes(search.toLowerCase());
        });
    }, [list, search]);

    const handleDelete = (id, name) => {
        if (confirm(`Are you sure you want to delete employee "${name}"?`)) {
            router.delete(route('organization.employees.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        const isActive = currentStatus === 'active';
        router.post(route('organization.employees.status', id), { 
            is_active: !isActive 
        }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Employees">
            <Head title="Employees" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Dashboard" subTitle="Employees" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Organization & HR', href: route('organization.employees.index') }
                    ]} />
                    
              
                    <div className="flex gap-3">
                        <Link href={route('organization.employee-documents.index')}>
                            <Button variant="secondary" size="md">
                                <FileText className="w-4 h-4 mr-1.5" /> Employee Documents
                            </Button>
                        </Link>
                        <Link href={route('organization.employees.create')}>
                            <Button variant="primary" size="md">
                                <Plus className="w-4 h-4 mr-1.5" /> Add Employee
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by name, code, or email..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>

                <EmployeesTable employees={filtered} onDelete={handleDelete} onStatus={handleStatus} />
            </div>
        </AppLayout>
    );
}