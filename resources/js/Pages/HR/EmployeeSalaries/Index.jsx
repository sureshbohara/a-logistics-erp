import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Filter, X } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import EmployeeSalariesTable from './Table';
import EmployeeSalaryFormModal from './FormModal';

export default function EmployeeSalariesIndex({ salaries, employees = [], components = [] }) {
    const [search, setSearch] = useState('');
    const [employeeId, setEmployeeId] = useState('');
    const [componentId, setComponentId] = useState('');
    const [isActive, setIsActive] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = salaries?.data ?? (Array.isArray(salaries) ? salaries : []);


    const filtered = useMemo(() => {
        const term = search.toLowerCase().trim();
        return list.filter((s) => {
            if (!term) return true;
            const empName = `${s.employee?.first_name ?? ''} ${s.employee?.last_name ?? ''}`.toLowerCase();
            const empCode = (s.employee?.employee_code ?? '').toLowerCase();
            const compName = (s.component?.component_name ?? '').toLowerCase();
            const compCode = (s.component?.component_code ?? '').toLowerCase();
            return empName.includes(term) || empCode.includes(term)
                || compName.includes(term) || compCode.includes(term);
        });
    }, [list, search]);

    const applyServerFilter = () => {
        router.get(route('hr.employee-salaries.index'), {
            employee_id: employeeId || undefined,
            salary_component_id: componentId || undefined,
            is_active: isActive === '' ? undefined : isActive,
        }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const resetFilters = () => {
        setEmployeeId('');
        setComponentId('');
        setIsActive('');
        router.get(route('hr.employee-salaries.index'), {}, { preserveState: true, preserveScroll: true });
    };

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (salary) => { setEditing(salary); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, label) => {
        if (confirm(`Delete salary record: "${label}"?`)) {
            router.delete(route('hr.employee-salaries.destroy', { employee_salary: id }), {
                preserveScroll: true,
            });
        }
    };

    const hasFilter = employeeId || componentId || isActive !== '';

    return (
        <AppLayout title="Employee Salaries">
            <Head title="Employee Salaries" />
            <div className="space-y-3">
           
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="HR"
                        subTitle="Employee Salaries"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Organization & HR', href: route('hr.employee-salaries.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Salary Record
                    </Button>
                </div>

           
                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                        <div className="relative lg:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search employee or component..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="inputClass pl-10"
                            />
                        </div>

                        <select
                            value={employeeId}
                            onChange={(e) => setEmployeeId(e.target.value)}
                            className="inputClass"
                        >
                            <option value="">All Employees</option>
                            {employees.map((e) => (
                                <option key={e.id} value={e.id}>
                                    {e.first_name} {e.last_name} ({e.employee_code})
                                </option>
                            ))}
                        </select>

                        <select
                            value={componentId}
                            onChange={(e) => setComponentId(e.target.value)}
                            className="inputClass"
                        >
                            <option value="">All Components</option>
                            {components.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.component_name} ({c.component_code})
                                </option>
                            ))}
                        </select>

                        <div className="flex gap-2">
                            <select
                                value={isActive}
                                onChange={(e) => setIsActive(e.target.value)}
                                className="inputClass flex-1"
                            >
                                <option value="">All</option>
                                <option value="1">Active</option>
                                <option value="0">Inactive</option>
                            </select>
                            <Button variant="secondary" onClick={applyServerFilter} title="Apply filters">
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

                {/* Table */}
                <EmployeeSalariesTable
                    salaries={filtered}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                />

                {/* Modal */}
                <EmployeeSalaryFormModal
                    isOpen={isModalOpen}
                    onClose={handleClose}
                    editing={editing}
                    onSuccess={handleSuccess}
                    employees={employees}
                    components={components}
                />
            </div>
        </AppLayout>
    );
}