import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import {
    Eye,
    FolderTree,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';

import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

import WorkflowFormModal from './FormModal';


export default function WorkflowsIndex({
    workflows,
}) {
    const [search, setSearch] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);

    const [editing, setEditing] = useState(null);

   
    const list = workflows?.data ?? (
        Array.isArray(workflows)
            ? workflows
            : []
    );

  
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) {
            return list;
        }

        return list.filter((workflow) => {
            const workflowName = (
                workflow.workflow_name || ''
            ).toLowerCase();

            const documentType = (
                workflow.document_type || ''
            ).toLowerCase();

            return (
                workflowName.includes(term)
                || documentType.includes(term)
            );
        });
    }, [list, search]);

   
    const handleCreate = () => {
        setEditing(null);
        setIsModalOpen(true);
    };

  
    const handleEdit = (workflow) => {
        setEditing(workflow);
        setIsModalOpen(true);
    };

   
    const handleClose = () => {
        setIsModalOpen(false);
        setEditing(null);
    };


    const handleSuccess = () => {
        handleClose();
    };

 
    const handleDelete = (id, name) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete the workflow "${name}"?`
        );

        if (!confirmed) {
            return;
        }

        router.delete(
            route('approval.workflows.destroy', id),
            {
                preserveScroll: true,
            }
        );
    };

  
    const handleStatus = (id, currentStatus) => {
        const newStatus = !currentStatus;

        router.post(
            route('approval.workflows.status', id),
            {
                is_active: newStatus,
            },
            {
                preserveScroll: true,
            }
        );
    };

    return (
        <AppLayout title="Approval Workflows">

            <Head title="Approval Workflows" />

            <div className="space-y-4">

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <Breadcrumb
                        title="Approvals"
                        subTitle="Workflows"
                        breadcrumbItems={[
                            {
                                label: 'Dashboard',
                                href: route('dashboard'),
                            },
                            {
                                label: 'Workflows',
                                href: route('approval.workflows.index'),
                            },
                        ]}
                    />

                    <Button
                        variant="primary"
                        size="md"
                        onClick={handleCreate}
                    >
                        <Plus className="mr-1.5 h-4 w-4" />

                        New Workflow
                    </Button>

                </div>

              
                <div className="card p-4">

                    <div className="relative max-w-full">

                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                            }}
                            placeholder="Search workflow or document type..."
                            className="inputClass pl-10"
                        />

                    </div>

                </div>

                {/* Workflow Table */}
                <div className="card overflow-hidden">

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[800px]">

                            {/* Table Header */}
                            <thead className="border-b bg-gray-50 dark:border-slate-700 dark:bg-slate-700/40">

                                <tr>

                                    <th className="table-th text-left">
                                        Workflow Name
                                    </th>

                                    <th className="table-th text-left">
                                        Document Type
                                    </th>

                                    <th className="table-th text-left">
                                        Steps
                                    </th>

                                    <th className="table-th text-left">
                                        Status
                                    </th>

                                    <th className="table-th text-left">
                                        Description
                                    </th>

                                    <th className="table-th text-right">
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            {/* Table Body */}
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">

                                {filtered.length > 0 ? (

                                    filtered.map((workflow) => (

                                        <tr
                                            key={workflow.id}
                                            className="hover:bg-gray-50 dark:hover:bg-slate-700/40"
                                        >

                                            {/* Workflow Name */}
                                            <td className="table-td">

                                                <div className="flex items-center gap-2">

                                                    <FolderTree className="h-4 w-4 flex-shrink-0 text-blue-600" />

                                                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {workflow.workflow_name}
                                                    </span>

                                                </div>

                                            </td>

                                            {/* Document Type */}
                                            <td className="table-td">

                                                <span className="font-mono text-sm text-gray-700 dark:text-gray-300">
                                                    {workflow.document_type}
                                                </span>

                                            </td>

                                            {/* Number of Steps */}
                                            <td className="table-td">

                                                <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                                    {workflow.steps?.length || 0} Steps
                                                </span>

                                            </td>

                                            {/* Workflow Status */}
                                            <td className="table-td">

                                                <button
                                                    type="button"
                                                    onClick={() => handleStatus(
                                                        workflow.id,
                                                        Boolean(workflow.is_active)
                                                    )}
                                                    aria-label={
                                                        workflow.is_active
                                                            ? 'Deactivate workflow'
                                                            : 'Activate workflow'
                                                    }
                                                    aria-pressed={Boolean(
                                                        workflow.is_active
                                                    )}
                                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                                        workflow.is_active
                                                            ? 'bg-emerald-600'
                                                            : 'bg-gray-300 dark:bg-gray-600'
                                                    }`}
                                                >

                                                    <span
                                                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                                                            workflow.is_active
                                                                ? 'translate-x-6'
                                                                : 'translate-x-1'
                                                        }`}
                                                    />

                                                </button>

                                                <span
                                                    className={`ml-2 text-xs font-medium ${
                                                        workflow.is_active
                                                            ? 'text-emerald-600'
                                                            : 'text-gray-500'
                                                    }`}
                                                >
                                                    {workflow.is_active
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </span>

                                            </td>

                                            {/* Description */}
                                            <td className="table-td">

                                                <p
                                                    className="max-w-xs truncate text-sm text-gray-600 dark:text-gray-400"
                                                    title={workflow.description || ''}
                                                >
                                                    {workflow.description || '—'}
                                                </p>

                                            </td>

                                            {/* Actions */}
                                            <td className="table-td">

                                                <div className="flex justify-end gap-2">

                                                    {/* View Workflow */}
                                                    <Link
                                                        href={route(
                                                            'approval.workflows.show',
                                                            workflow.id
                                                        )}
                                                        className="rounded border border-emerald-200 p-2 text-emerald-600 transition-colors hover:bg-emerald-50 dark:border-emerald-800 dark:hover:bg-emerald-900/20"
                                                        title="View and manage steps"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>

                                                    {/* Edit Workflow */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(
                                                            workflow
                                                        )}
                                                        className="rounded border border-blue-200 p-2 text-blue-600 transition-colors hover:bg-blue-50 dark:border-blue-800 dark:hover:bg-blue-900/20"
                                                        title="Edit workflow"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>

                                                    {/* Delete Workflow */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(
                                                            workflow.id,
                                                            workflow.workflow_name
                                                        )}
                                                        className="rounded border border-red-200 p-2 text-red-600 transition-colors hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
                                                        title="Delete workflow"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    /* Empty State */
                                    <tr>

                                        <td
                                            colSpan="6"
                                            className="px-4 py-12 text-center"
                                        >

                                            <FolderTree className="mx-auto mb-3 h-12 w-12 text-gray-400 opacity-30" />

                                            <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300">
                                                No Workflows Found
                                            </h3>

                                            <p className="mt-1 text-sm text-gray-500">
                                                {search
                                                    ? 'Try changing your search keyword.'
                                                    : 'Create your first approval workflow to get started.'}
                                            </p>

                                            {!search && (
                                                <div className="mt-4">

                                                    <Button
                                                        variant="primary"
                                                        size="sm"
                                                        onClick={handleCreate}
                                                    >
                                                        <Plus className="mr-1.5 h-4 w-4" />

                                                        Create Workflow
                                                    </Button>

                                                </div>
                                            )}

                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

          
                <WorkflowFormModal
                    isOpen={isModalOpen}
                    onClose={handleClose}
                    editing={editing}
                    onSuccess={handleSuccess}
                />

            </div>

        </AppLayout>
    );
}