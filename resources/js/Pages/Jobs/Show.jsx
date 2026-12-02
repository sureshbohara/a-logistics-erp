import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    User, MapPin, Pencil, Briefcase,
    Users, Layers, ClipboardList, FileText, Wallet, DollarSign,
    CheckCircle, Lock, ShoppingCart,
} from 'lucide-react';

import OverviewTab from './Tabs/OverviewTab';
import AssignmentsTab from './Tabs/AssignmentsTab';
import ServicesTab from './Tabs/ServicesTab';
import NotesTab from './Tabs/NotesTab';
import DocumentsTab from './Tabs/DocumentsTab';
import CostsTab from './Tabs/CostsTab';
import RevenuesTab from './Tabs/RevenuesTab';
import ChecklistsTab from './Tabs/ChecklistsTab';
import ClosureTab from './Tabs/ClosureTab';
import ProcurementTab from './Tabs/ProcurementTab';

const STATUS_STYLES = {
    draft:            'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    open:             'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    in_progress:      'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    pending_approval: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    completed:        'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    closed:           'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    cancelled:        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};


const TABS = [
    { key: 'overview',    label: 'Overview' },
    { key: 'assignments', label: 'Assignments' },
    { key: 'services',    label: 'Services' },
    { key: 'notes',       label: 'Notes' },
    { key: 'documents',   label: 'Documents' },
    { key: 'costs',       label: 'Costs' },
    { key: 'revenues',    label: 'Revenues' },
    { key: 'checklists',  label: 'Checklists' },
    { key: 'closure',     label: 'Closure' },
    { key: 'procurement', label: 'Procurement' },
];

export default function JobShow({ job, employees = [], departments = [], chargeCodes = [], currencies = [] }) {
    const [activeTab, setActiveTab] = useState('overview');

    return (
        <AppLayout title="Job Details">
            <Head title={job.job_number} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Operations" subTitle={job.job_number} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Jobs', href: route('jobs.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Link href={route('jobs.index')}>
                            <Button variant="secondary" size="md">Back</Button>
                        </Link>
                        <Link href={route('jobs.edit', job.id)}>
                            <Button variant="primary" size="md">
                                <Pencil className="w-4 h-4 mr-1.5" /> Edit
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                            <Briefcase className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{job.job_number}</h1>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[job.status] || STATUS_STYLES.draft}`}>
                                    {job.status}
                                </span>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                                    {job.priority}
                                </span>
                            </div>
                            <p className="text-lg font-medium mt-1">{job.job_title}</p>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1">
                                    <User className="w-4 h-4" /> {job.customer?.company_name || job.customer?.contact_person}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Briefcase className="w-4 h-4" /> {job.service_type}
                                </span>
                                <span className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4" /> {job.origin_country?.country_code || '—'} → {job.destination_country?.country_code || '—'}
                                </span>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-gray-500">Est. Revenue</p>
                            <p className="text-xl font-bold text-emerald-600">
                                {job.currency?.code} {Number(job.estimated_revenue || 0).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="border-b border-gray-200 dark:border-slate-700 overflow-x-auto">
                        <div className="flex">
                            {TABS.map((tab) => {
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                                            isActive
                                                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                                                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                    >
                            
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="p-6">
                        {activeTab === 'overview' && <OverviewTab job={job} />}
                        {activeTab === 'assignments' && <AssignmentsTab job={job} employees={employees} departments={departments} />}
                        {activeTab === 'services' && <ServicesTab job={job} departments={departments} chargeCodes={chargeCodes} currencies={currencies} />}
                        {activeTab === 'notes' && <NotesTab job={job} employees={employees} />}
                        {activeTab === 'documents' && <DocumentsTab job={job} />}
                        {activeTab === 'costs' && <CostsTab job={job} currencies={currencies} />}
                        {activeTab === 'revenues' && <RevenuesTab job={job} currencies={currencies} />}
                        {activeTab === 'checklists' && <ChecklistsTab job={job} departments={departments} />}
                        {activeTab === 'closure' && <ClosureTab job={job} />}
                        {activeTab === 'procurement' && <ProcurementTab job={job} />}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}