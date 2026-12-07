import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    User, MapPin, Pencil, Ship, Plane, Truck, Package,
    Route as RouteIcon, Calendar, Container, Boxes, Activity,
    Wallet, FileText
} from 'lucide-react';

import OverviewTab from './Tabs/OverviewTab';
import RoutesTab from './Tabs/RoutesTab';
import BookingsTab from './Tabs/BookingsTab';
import ContainersTab from './Tabs/ContainersTab';
import PackagesTab from './Tabs/PackagesTab';
import TrackingsTab from './Tabs/TrackingsTab';
import CostsTab from './Tabs/CostsTab';
import DocumentsTab from './Tabs/DocumentsTab';
import AirFreightTab from './Tabs/AirFreightTab';
import SeaFreightTab from './Tabs/SeaFreightTab';
import LandFreightTab from './Tabs/LandFreightTab';

const STATUS_STYLES = {
    draft:        'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    booked:       'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    in_transit:   'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    arrived:      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    customs_hold: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    delivered:    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    cancelled:    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const MODE_ICONS = { air: Plane, sea: Ship, land: Truck, multimodal: Package };

const BASE_TABS = [
    { key: 'overview', label: 'Overview', icon: User },
    { key: 'routes', label: 'Routes', icon: RouteIcon },
    { key: 'bookings', label: 'Bookings', icon: Calendar },
    { key: 'containers', label: 'Containers', icon: Container },
    { key: 'packages', label: 'Packages', icon: Boxes },
    { key: 'trackings', label: 'Tracking', icon: Activity },
    { key: 'costs', label: 'Costs', icon: Wallet },
    { key: 'documents', label: 'Documents', icon: FileText },
];

const MODE_TABS = {
    air: { key: 'air', label: 'Air Freight', icon: Plane },
    sea: { key: 'sea', label: 'Sea Freight', icon: Ship },
    land: { key: 'land', label: 'Land Freight', icon: Truck },
};

export default function ShipmentShow({
    shipment,
    suppliers = [],
    currencies = [],
    locations = [],
    hsCodes = [],
    countries = []
}) {
    const [activeTab, setActiveTab] = useState('overview');

    const ModeIcon = MODE_ICONS[shipment.shipment_mode] || Ship;
    const modeTab = MODE_TABS[shipment.shipment_mode];
    const tabs = modeTab ? [...BASE_TABS, modeTab] : BASE_TABS;

    return (
        <AppLayout title={`Shipment: ${shipment.shipment_number}`}>
            <Head title={`Shipment: ${shipment.shipment_number}`} />
            <div className="space-y-3">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Operations"
                        subTitle={shipment.shipment_number}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Shipments', href: route('shipment.index') },
                        ]}
                    />
                    <div className="flex gap-2">
                        <Link href={route('shipment.index')}>
                            <Button variant="secondary" size="md">Back</Button>
                        </Link>
                        <Link href={route('shipment.edit', shipment.id)}>
                            <Button variant="primary" size="md">
                                <Pencil className="w-4 h-4 mr-1.5" /> Edit
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                            <ModeIcon className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                                    {shipment.shipment_number}
                                </h1>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[shipment.status] || STATUS_STYLES.draft}`}>
                                    {shipment.status?.replace('_', ' ')}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1">
                                    <User className="w-4 h-4" />
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {shipment.customer?.company_name || shipment.customer?.contact_person || 'N/A'}
                                    </span>
                                </span>
                                <span className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4" />
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {shipment.route_display}
                                    </span>
                                </span>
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
                                            isActive
                                                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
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
                        {activeTab === 'overview' && <OverviewTab shipment={shipment} />}

                        {activeTab === 'routes' && (
                            <RoutesTab
                                shipment={shipment}
                                suppliers={suppliers}
                                locations={locations}
                            />
                        )}

                        {activeTab === 'bookings' && (
                            <BookingsTab
                                shipment={shipment}
                                suppliers={suppliers}
                                locations={locations}
                            />
                        )}

                        {activeTab === 'containers' && <ContainersTab shipment={shipment} />}

                        {activeTab === 'packages' && (
                            <PackagesTab shipment={shipment} hsCodes={hsCodes} />
                        )}

        
                        {activeTab === 'trackings' && (
                            <TrackingsTab
                                shipment={shipment}
                                locations={locations}
                                countries={countries}
                            />
                        )}

                        {activeTab === 'costs' && (
                            <CostsTab
                                shipment={shipment}
                                suppliers={suppliers}
                                currencies={currencies}
                            />
                        )}

                        {activeTab === 'documents' && <DocumentsTab shipment={shipment} />}

                        {activeTab === 'air' && <AirFreightTab shipment={shipment} />}
                        {activeTab === 'sea' && <SeaFreightTab shipment={shipment} />}
                        {activeTab === 'land' && <LandFreightTab shipment={shipment} />}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}