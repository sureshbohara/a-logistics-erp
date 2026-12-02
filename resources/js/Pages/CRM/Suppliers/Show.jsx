import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { User, Mail, Phone, FileText, Pencil, Globe, Users, Truck, Package } from 'lucide-react';

import OverviewTab from './Tabs/OverviewTab';
import ContactsTab from './Tabs/ContactsTab';
import ServicesTab from './Tabs/ServicesTab';
import DocumentsTab from './Tabs/DocumentsTab';

const STATUS_STYLES = {
    active:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    inactive:  'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    suspended: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const TABS = [
    { key: 'overview',  label: 'Overview',  icon: User },
    { key: 'contacts',  label: 'Contacts',  icon: Users },
    { key: 'services',  label: 'Services',  icon: Package },
    { key: 'documents', label: 'Documents', icon: FileText },
];

export default function SupplierShow({ supplier, countries = [] }) {
    const [activeTab, setActiveTab] = useState('overview');

    return (
        <AppLayout title="Supplier Details">
            <Head title={supplier.company_name || supplier.supplier_code} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="CRM" subTitle={supplier.company_name || supplier.supplier_code} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Suppliers', href: route('crm.suppliers.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Link href={route('crm.suppliers.index')}>
                            <Button variant="secondary" size="md">Back</Button>
                        </Link>
                        <Link href={route('crm.suppliers.edit', supplier.id)}>
                            <Button variant="primary" size="md"><Pencil className="w-4 h-4 mr-1.5" /> Edit</Button>
                        </Link>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                            {supplier.company_name?.charAt(0).toUpperCase() || 'S'}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{supplier.company_name}</h1>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[supplier.status] || STATUS_STYLES.inactive}`}>
                                    {supplier.status}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 mt-1 font-mono">{supplier.supplier_code}</p>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                {supplier.email && <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {supplier.email}</span>}
                                {supplier.phone && <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> {supplier.phone}</span>}
                                {supplier.country && <span className="flex items-center gap-1"><Globe className="w-4 h-4" /> {supplier.country.country_name}</span>}
                                <span className="flex items-center gap-1 capitalize"><Truck className="w-4 h-4" /> {supplier.supplier_type?.replace(/_/g, ' ')}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="border-b border-gray-200 dark:border-slate-700">
                        <div className="flex overflow-x-auto">
                            {TABS.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.key;
                                return (
                                    <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                        className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                                            isActive
                                                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                                                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                        }`}>
                                        <Icon className="w-4 h-4" /> {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <div className="p-6">
                        {activeTab === 'overview' && <OverviewTab supplier={supplier} />}
                        {activeTab === 'contacts' && <ContactsTab supplier={supplier} />}
                        {activeTab === 'services' && <ServicesTab supplier={supplier} countries={countries} />}
                        {activeTab === 'documents' && <DocumentsTab supplier={supplier} />}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}