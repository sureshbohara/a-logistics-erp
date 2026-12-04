import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import {
    ArrowLeft,
    Building2,
    FolderTree,
    Pencil,
    Plus,
    Shield,
    Trash2,
    Users,
} from 'lucide-react';

import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

import StepFormModal from './StepFormModal';


export default function WorkflowShow({
    workflow,
    roles = [],
    departments = [],
}) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [editingStep, setEditingStep] = useState(null);

  
    const steps = workflow?.steps || [];

    const openCreate = () => {
        setEditingStep(null);
        setIsModalOpen(true);
    };

    const openEdit = (step) => {
        setEditingStep(step);
        setIsModalOpen(true);
    };

    const handleClose = () => {
        setIsModalOpen(false);
        setEditingStep(null);
    };

 
    const handleSuccess = () => {
        handleClose();
    };

 
    const handleDeleteStep = (stepId, stepName) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete the step "${stepName}"?`
        );

        if (!confirmed) {
            return;
        }

        router.delete(
            route('approval.workflows.steps.destroy', {
                workflow: workflow.id,
                step: stepId,
            }),
            {
                preserveScroll: true,
            }
        );
    };

    return (
        <AppLayout title={`Workflow: ${workflow.workflow_name}`}>
            <Head title={workflow.workflow_name} />

            <div className="space-y-4">

                {/* Page Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <Breadcrumb
                        title="Approvals"
                        subTitle={workflow.workflow_name}
                        breadcrumbItems={[
                            {
                                label: 'Dashboard',
                                href: route('dashboard'),
                            },
                            {
                                label: 'Workflows',
                                href: route('approval.workflows.index'),
                            },
                            {
                                label: workflow.workflow_name,
                                href: route(
                                    'approval.workflows.show',
                                    workflow.id
                                ),
                            },
                        ]}
                    />

                    <Link href={route('approval.workflows.index')}>
                        <Button
                            variant="secondary"
                            size="md"
                        >
                            <ArrowLeft className="mr-1.5 h-4 w-4" />

                            Back
                        </Button>
                    </Link>

                </div>

                {/* Workflow Information */}
                <div className="card p-6">

                    <div className="flex items-start gap-4">

                        <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                            <FolderTree className="h-7 w-7" />
                        </div>

                        <div className="flex-1">

                            <div className="mb-2 flex flex-wrap items-center gap-3">

                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {workflow.workflow_name}
                                </h1>

                                <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                        workflow.is_active
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-gray-100 text-gray-600'
                                    }`}
                                >
                                    {workflow.is_active
                                        ? 'Active'
                                        : 'Inactive'}
                                </span>

                            </div>

                            <div className="mb-2 text-sm text-gray-600 dark:text-gray-400">

                                <span className="font-medium">
                                    Document Type:
                                </span>

                                <span className="ml-2 font-mono">
                                    {workflow.document_type}
                                </span>

                            </div>

                            {workflow.description && (
                                <div className="mt-3">

                                    <h3 className="mb-1 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                        Description
                                    </h3>

                                    <p className="whitespace-pre-line text-sm text-gray-600 dark:text-gray-400">
                                        {workflow.description}
                                    </p>

                                </div>
                            )}

                        </div>

                    </div>

                </div>

                {/* Approval Steps */}
                <div className="card p-6">

                    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                        <div>

                            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">

                                <Shield className="h-5 w-5 text-blue-600" />

                                Approval Steps

                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                                    {steps.length}
                                </span>

                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Configure the approval sequence for this workflow.
                            </p>

                        </div>

                        <Button
                            variant="primary"
                            size="sm"
                            onClick={openCreate}
                        >
                            <Plus className="mr-1.5 h-4 w-4" />

                            Add Step
                        </Button>

                    </div>

                    {/* Steps List */}
                    {steps.length > 0 ? (

                        <div className="space-y-3">

                            {steps.map((step) => (

                                <div
                                    key={step.id}
                                    className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800 sm:flex-row sm:items-center"
                                >

                                    {/* Step Order */}
                                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                        {step.step_order}
                                    </div>

                                    {/* Step Information */}
                                    <div className="flex-1">

                                        <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
                                            {step.step_name}
                                        </h3>

                                        <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">

                                            {/* Approver Role */}
                                            {step.role && (
                                                <span className="flex items-center gap-1">
                                                    <Users className="h-3.5 w-3.5" />

                                                    Role:

                                                    <span className="font-medium">
                                                        {step.role.role_name
                                                            || step.role.name
                                                            || 'N/A'}
                                                    </span>
                                                </span>
                                            )}

                                            {/* Department */}
                                            {step.department && (
                                                <span className="flex items-center gap-1">
                                                    <Building2 className="h-3.5 w-3.5" />

                                                    Department:

                                                    <span className="font-medium">
                                                        {step.department.department_name
                                                            || step.department.name
                                                            || 'N/A'}
                                                    </span>
                                                </span>
                                            )}

                                            {/* Mandatory Status */}
                                            <span
                                                className={`rounded px-2 py-0.5 text-xs font-semibold ${
                                                    step.is_mandatory
                                                        ? 'bg-amber-100 text-amber-700'
                                                        : 'bg-gray-100 text-gray-600'
                                                }`}
                                            >
                                                {step.is_mandatory
                                                    ? 'Mandatory'
                                                    : 'Optional'}
                                            </span>

                                            {/* SLA */}
                                            {step.sla_hours !== null
                                                && step.sla_hours !== undefined && (
                                                    <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                                                        SLA: {step.sla_hours} hours
                                                    </span>
                                                )}

                                            {/* Amount Range */}
                                            {(step.min_amount !== null
                                                && step.min_amount !== undefined)
                                                || (step.max_amount !== null
                                                    && step.max_amount !== undefined) ? (
                                                        <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
                                                            Amount:

                                                            {' '}

                                                            {step.min_amount ?? 0}

                                                            {' - '}

                                                            {step.max_amount ?? 'Unlimited'}
                                                        </span>
                                                    ) : null}

                                        </div>

                                    </div>

                                    {/* Step Actions */}
                                    <div className="flex items-center gap-2">

                                        <button
                                            type="button"
                                            onClick={() => openEdit(step)}
                                            className="rounded border border-blue-200 p-2 text-blue-600 transition-colors hover:bg-blue-50 dark:border-blue-800 dark:hover:bg-blue-900/20"
                                            title="Edit step"
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleDeleteStep(
                                                step.id,
                                                step.step_name
                                            )}
                                            className="rounded border border-red-200 p-2 text-red-600 transition-colors hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
                                            title="Delete step"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    ) : (

                        /* Empty State */
                        <div className="rounded-xl border-2 border-dashed border-gray-200 py-12 text-center dark:border-slate-700">

                            <Shield className="mx-auto mb-3 h-12 w-12 text-gray-400 opacity-30" />

                            <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300">
                                No Approval Steps
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                No approval steps have been configured for this workflow.
                            </p>

                            <div className="mt-4">

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={openCreate}
                                >
                                    <Plus className="mr-1.5 h-4 w-4" />

                                    Add First Step
                                </Button>

                            </div>

                        </div>

                    )}

                </div>

                <StepFormModal
                    isOpen={isModalOpen}
                    onClose={handleClose}
                    editingStep={editingStep}
                    onSuccess={handleSuccess}
                    workflowId={workflow.id}
                    roles={roles}
                    departments={departments}
                />

            </div>
        </AppLayout>
    );
}