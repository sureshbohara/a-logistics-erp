import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { User, Mail, Phone, Pencil, Building2, Globe, TrendingUp, UserPlus, PhoneCall, CheckCircle2 } from 'lucide-react';

import OverviewTab from './Tabs/OverviewTab';
import FollowUpsTab from './Tabs/FollowUpsTab';

const STATUS_STYLES = {
    new:          'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    contacted:    'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    qualified:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    proposal:     'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    negotiation:  'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    won:          'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    lost:         'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const TABS = [
    { key: 'overview',   label: 'Overview',   icon: User },
    { key: 'follow-ups', label: 'Follow-ups', icon: PhoneCall },
];

export default function LeadShow({ lead, employees = [] }) {
    const [activeTab, setActiveTab] = useState('overview');
    const isConverted = !!lead.converted_to_customer_id;
    const isWon = lead.status === 'won';

    const handleConvert = () => {
        if (confirm('Convert this lead to a customer? This will create a new customer record.')) {
            router.post(route('crm.leads.convert', lead.id));
        }
    };

    return (
        <AppLayout title="Lead Details">
            <Head title={lead.name} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="CRM" subTitle={lead.name} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Leads', href: route('crm.leads.index') },
                    ]} />
                    <div className="flex gap-2 flex-wrap">
                        <Link href={route('crm.leads.index')}>
                            <Button variant="secondary" size="md">Back</Button>
                        </Link>
                        {isWon && !isConverted && (
                            <Button variant="primary" size="md" onClick={handleConvert}>
                                <UserPlus className="w-4 h-4 mr-1.5" /> Convert to Customer
                            </Button>
                        )}
                        {isConverted && (
                            <Link href={route('crm.customers.show', lead.converted_to_customer_id)}>
                                <Button variant="primary" size="md">
                                    <CheckCircle2 className="w-4 h-4 mr-1.5" /> View Customer
                                </Button>
                            </Link>
                        )}
                        <Link href={route('crm.leads.edit', lead.id)}>
                            <Button variant="secondary" size="md">
                                <Pencil className="w-4 h-4 mr-1.5" /> Edit
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Header Card */}
                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                            {lead.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{lead.name}</h1>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[lead.status] || STATUS_STYLES.new}`}>
                                    {lead.status}
                                </span>
                                {isConverted && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                                        <CheckCircle2 className="w-3 h-3" /> Converted
                                    </span>
                                )}
                            </div>
                            {lead.company_name && (
                                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 flex items-center gap-1">
                                    <Building2 className="w-4 h-4" /> {lead.company_name}
                                </p>
                            )}
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                {lead.email && <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {lead.email}</span>}
                                {lead.phone && <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> {lead.phone}</span>}
                                {lead.estimated_value && (
                                    <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                                        <TrendingUp className="w-4 h-4" /> {lead.currency?.code || ''} {Number(lead.estimated_value).toLocaleString()}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="card">
                    <div className="border-b border-gray-200 dark:border-slate-700">
                        <div className="flex overflow-x-auto">
                            {TABS.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                                            isActive
                                                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                                                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" /> {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <div className="p-6">
                        {activeTab === 'overview' && <OverviewTab lead={lead} />}
                        {activeTab === 'follow-ups' && <FollowUpsTab lead={lead} employees={employees} />}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}