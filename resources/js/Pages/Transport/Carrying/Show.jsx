import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { Package, Users, Wallet, Calendar, Pencil } from 'lucide-react';

import OverviewTab from './Tabs/OverviewTab';
import AssignmentsTab from './Tabs/AssignmentsTab';
import ExpensesTab from './Tabs/ExpensesTab';

const STATUS_STYLES = {
    scheduled: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const OPERATION_TYPES = {
    loading: 'Loading',
    unloading: 'Unloading',
    shifting: 'Shifting',
    stacking: 'Stacking',
    palletizing: 'Palletizing',
};

export default function CarryingShow({ carryingOperation, employees = [], currencies = [] }) {
    const [activeTab, setActiveTab] = useState('overview');

    const tabs = [
        { key: 'overview', label: 'Overview', icon: Package },
        { key: 'assignments', label: 'Assignments', icon: Users },
        { key: 'expenses', label: 'Expenses', icon: Wallet },
    ];

    return (
        <AppLayout title={`Carrying: ${carryingOperation.carrying_number}`}>
            <Head title={`Carrying: ${carryingOperation.carrying_number}`} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Transport" subTitle={carryingOperation.carrying_number} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Carrying', href: route('transport.carrying.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Link href={route('transport.carrying.index')}>
                            <Button variant="secondary" size="md">Back</Button>
                        </Link>
                        <Link href={route('transport.carrying.edit', carryingOperation.id)}>
                            <Button variant="primary" size="md">
                                <Pencil className="w-4 h-4 mr-1.5" /> Edit
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white flex-shrink-0">
                            <Package className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{carryingOperation.carrying_number}</h1>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[carryingOperation.status]}`}>
                                    {carryingOperation.status?.replace('_', ' ')}
                                </span>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 capitalize">
                                    {OPERATION_TYPES[carryingOperation.operation_type]}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1 font-medium">
                                    {carryingOperation.origin} <span className="text-gray-400 mx-1">→</span> {carryingOperation.destination}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" /> {carryingOperation.start_date ? new Date(carryingOperation.start_date).toLocaleDateString() : 'Not started'}
                                </span>
                                {carryingOperation.vehicle && (
                                    <span className="flex items-center gap-1">Vehicle: <span className="font-medium">{carryingOperation.vehicle.vehicle_number}</span></span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="border-b border-gray-200 dark:border-slate-700 overflow-x-auto">
                        <div className="flex">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                                            isActive ? 'border-purple-600 text-purple-600 dark:text-purple-400' : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" /> {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="p-6">
                        {activeTab === 'overview' && <OverviewTab carryingOperation={carryingOperation} />}
                        {activeTab === 'assignments' && <AssignmentsTab carryingOperation={carryingOperation} employees={employees} />}
                        {activeTab === 'expenses' && <ExpensesTab carryingOperation={carryingOperation} currencies={currencies} />}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}