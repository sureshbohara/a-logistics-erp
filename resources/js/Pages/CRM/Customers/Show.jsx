import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    User, Mail, Phone, MapPin, FileText,
    Pencil, Globe, Users,
} from 'lucide-react';

import ContactsTab from './Tabs/ContactsTab';
import AddressesTab from './Tabs/AddressesTab';
import DocumentsTab from './Tabs/DocumentsTab';

const STATUS_STYLES = {
    active:      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    inactive:    'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    blacklisted: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const TABS = [
    { key: 'overview',  label: 'Overview',  icon: User },
    { key: 'contacts',  label: 'Contacts',  icon: Users },
    { key: 'addresses', label: 'Addresses', icon: MapPin },
    { key: 'documents', label: 'Documents', icon: FileText },
];

export default function CustomerShow({ customer, countries = [] }) {  
    const [activeTab, setActiveTab] = useState('overview');

    return (
        <AppLayout title="Customer Details">
            <Head title={customer.company_name || customer.customer_code} />

            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Dashboard"
                        subTitle={customer.company_name || customer.customer_code}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Customers', href: route('crm.customers.index') },
                        ]}
                    />
                    <div className="flex gap-2">
                        <Link href={route('crm.customers.index')}>
                            <Button variant="secondary" size="md">Back</Button>
                        </Link>
                        <Link href={route('crm.customers.edit', customer.id)}>
                            <Button variant="primary" size="md">
                                <Pencil className="w-4 h-4 mr-1.5" /> Edit
                            </Button>
                        </Link>
                    </div>
                </div>

             
                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                            {customer.company_name?.charAt(0).toUpperCase() || customer.contact_person?.charAt(0).toUpperCase() || 'C'}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {customer.company_name || customer.contact_person || customer.customer_code}
                                </h1>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[customer.status] || STATUS_STYLES.inactive}`}>
                                    {customer.status}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 mt-1 font-mono">{customer.customer_code}</p>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                {customer.email && <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {customer.email}</span>}
                                {customer.phone && <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> {customer.phone}</span>}
                                {customer.country && <span className="flex items-center gap-1"><Globe className="w-4 h-4" /> {customer.country.country_name}</span>}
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
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                                            isActive
                                                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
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
                        {activeTab === 'overview' && <OverviewTab customer={customer} />}
                        {activeTab === 'contacts' && <ContactsTab customer={customer} />}
                        {activeTab === 'addresses' && <AddressesTab customer={customer} countries={countries} />}
                        {activeTab === 'documents' && <DocumentsTab customer={customer} />}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function OverviewTab({ customer }) {

    const paymentTerm         = customer.paymentTerm ?? customer.payment_term;
    const assignedSalesPerson = customer.assignedSalesPerson ?? customer.assigned_sales_person;

    const fields = [
        { label: 'Customer Type',   value: customer.customer_type },
        { label: 'Contact Person',  value: customer.contact_person },
        { label: 'Email',           value: customer.email },
        { label: 'Phone',           value: customer.phone },
        { label: 'Alternate Phone', value: customer.alternate_phone },
        { label: 'PAN Number',      value: customer.pan_number },
        { label: 'VAT Number',      value: customer.vat_number },
        { label: 'Credit Limit',    value: customer.credit_limit },
        { label: 'Currency',        value: customer.currency?.code },
        { label: 'Payment Terms',   value: paymentTerm?.term_name },
        {
            label: 'Sales Person',
            value: assignedSalesPerson
                ? `${assignedSalesPerson.first_name} ${assignedSalesPerson.last_name}`
                : null,
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Details</h3>
                <dl className="space-y-3">
                    {fields.map((f, i) => f.value && (
                        <div key={i} className="flex justify-between text-sm">
                            <dt className="text-gray-500 dark:text-gray-400">{f.label}</dt>
                            <dd className="text-gray-900 dark:text-white font-medium text-right">{f.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Address</h3>
                <div className="space-y-4">
                    {customer.billing_address && (
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Billing Address</p>
                            <p className="text-sm text-gray-900 dark:text-white whitespace-pre-line">{customer.billing_address}</p>
                        </div>
                    )}
                    {customer.shipping_address && (
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Shipping Address</p>
                            <p className="text-sm text-gray-900 dark:text-white whitespace-pre-line">{customer.shipping_address}</p>
                        </div>
                    )}
                    {customer.notes && (
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Notes</p>
                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{customer.notes}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}