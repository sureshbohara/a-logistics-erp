import React, { useState, useMemo } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { Plus, Search, FileText, ArrowLeft } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import EmployeeDocumentsTable from './Table';
import EmployeeDocumentFormModal from './FormModal';

export default function EmployeeDocumentsIndex({ documents, employees }) {
    const [search, setSearch] = useState('');
    const [employeeFilter, setEmployeeFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = documents?.data ?? (Array.isArray(documents) ? documents : []);

    const filtered = useMemo(() => {
        return list.filter(d => {
            const matchSearch = d.document_type?.toLowerCase().includes(search.toLowerCase()) || 
                                d.document_number?.toLowerCase().includes(search.toLowerCase());
            const matchEmployee = employeeFilter ? d.employee_id === employeeFilter : true;
            return matchSearch && matchEmployee;
        });
    }, [list, search, employeeFilter]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (d) => { setEditing(d); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, type) => {
        if (confirm(`Delete document "${type}"? This action cannot be undone.`)) {
            router.delete(route('organization.employee-documents.destroy', id), { preserveScroll: true });
        }
    };

    const employeeOptions = employees?.map(e => ({ value: e.value || e.id, label: e.label || `${e.first_name} ${e.last_name}` })) || [];



                    
    return (
        <AppLayout title="Employee Documents">
            <Head title="Employee Documents" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Dashboard" subTitle="Documents" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Organization & HR', href: route('organization.employees.index') },
                        { label: 'Employee', href: route('organization.employees.index') }
                    ]} />
                    
                    <div className="flex gap-3">
                        <Link href={route('organization.employees.index')}>
                            <Button variant="secondary" size="md">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Employees
                            </Button>
                        </Link>
                        <Button variant="primary" size="md" onClick={handleCreate}>
                            <Plus className="w-4 h-4 mr-1.5" /> Add Document
                        </Button>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder="Search by document type or number..." 
                                value={search} 
                                onChange={(e) => setSearch(e.target.value)} 
                                className="inputClass pl-10" 
                            />
                        </div>
                        <select 
                            value={employeeFilter} 
                            onChange={(e) => setEmployeeFilter(e.target.value)} 
                            className="inputClass md:w-64"
                        >
                            <option value="">All Employees</option>
                            {employeeOptions.map(emp => (
                                <option key={emp.value} value={emp.value}>{emp.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <EmployeeDocumentsTable documents={filtered} onDelete={handleDelete} onEdit={handleEdit} />
                <EmployeeDocumentFormModal 
                    isOpen={isModalOpen} 
                    onClose={handleClose} 
                    editing={editing} 
                    onSuccess={handleSuccess} 
                    employees={employeeOptions} 
                />
            </div>
        </AppLayout>
    );
}