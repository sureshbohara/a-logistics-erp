import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    User, Pencil, FileCheck, Package, FileText, ClipboardList,
    Scale, Wallet, CheckCircle,
} from 'lucide-react';

import OverviewTab from './Tabs/OverviewTab';
import ItemsTab from './Tabs/ItemsTab';
import DocumentsTab from './Tabs/DocumentsTab';
import DeclarationsTab from './Tabs/DeclarationsTab';
import DutyTaxesTab from './Tabs/DutyTaxesTab';
import PaymentsTab from './Tabs/PaymentsTab';
import ReleaseTab from './Tabs/ReleaseTab';

const STATUS_STYLES = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    documents_pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    documents_verified: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    declaration_submitted: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    duty_assessed: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    duty_paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    inspection_required: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    inspection_completed: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
    cleared: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    released: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    held: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    cancelled: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
};

const TABS = [
    { key: 'overview', label: 'Overview', icon: User },
    { key: 'items', label: 'Items', icon: Package },
    { key: 'documents', label: 'Documents', icon: FileText },
    { key: 'declarations', label: 'Declarations', icon: ClipboardList },
    { key: 'duty-taxes', label: 'Duty & Taxes', icon: Scale },
    { key: 'payments', label: 'Payments', icon: Wallet },
    { key: 'release', label: 'Release', icon: CheckCircle },
];

export default function CustomsShow({
    case: customsCase,
    canBeReleased = false,
    currencies = [],
    hsCodes = [],
    countries = []
}) {
    const [activeTab, setActiveTab] = useState('overview');

    return (
        <AppLayout title="Customs Case Details">
            <Head title={customsCase.case_number} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Operations" subTitle={customsCase.case_number} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Customs', href: route('customs.cases.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Link href={route('customs.cases.index')}>
                            <Button variant="secondary" size="md">Back</Button>
                        </Link>
                        <Link href={route('customs.cases.edit', customsCase.id)}>
                            <Button variant="primary" size="md">
                                <Pencil className="w-4 h-4 mr-1.5" /> Edit
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                            <FileCheck className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{customsCase.case_number}</h1>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[customsCase.status] || STATUS_STYLES.draft}`}>
                                    {customsCase.status?.replace(/_/g, ' ')}
                                </span>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 capitalize">
                                    {customsCase.declaration_type}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1">
                                    <User className="w-4 h-4" /> {customsCase.customer?.company_name || customsCase.customer?.contact_person}
                                </span>
                                {customsCase.declaration_number && (
                                    <span className="font-mono">Decl: {customsCase.declaration_number}</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="border-b border-gray-200 dark:border-slate-700 overflow-x-auto">
                        <div className="flex">
                            {TABS.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                                            isActive ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" /> {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="p-6">
                        {activeTab === 'overview' && <OverviewTab customsCase={customsCase} />}
                        {activeTab === 'items' && <ItemsTab customsCase={customsCase} currencies={currencies} hsCodes={hsCodes} countries={countries} />}
                        {activeTab === 'documents' && <DocumentsTab customsCase={customsCase} />}
                        {activeTab === 'declarations' && <DeclarationsTab customsCase={customsCase} currencies={currencies} />}
                        {activeTab === 'duty-taxes' && <DutyTaxesTab customsCase={customsCase} currencies={currencies} hsCodes={hsCodes} />}
                        {activeTab === 'payments' && <PaymentsTab customsCase={customsCase} currencies={currencies} />}
                        {activeTab === 'release' && (
                            <ReleaseTab customsCase={customsCase} canBeReleased={canBeReleased} />
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}