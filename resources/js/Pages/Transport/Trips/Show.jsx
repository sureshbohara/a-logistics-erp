import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { Truck, MapPin, Fuel, FileText, Calendar, Pencil, Eye, Download, ArrowLeft } from 'lucide-react';

import OverviewTab from './Tabs/OverviewTab';
import StopsTab from './Tabs/StopsTab';
import FuelExpensesTab from './Tabs/FuelExpensesTab';

const STATUS_STYLES = {
    scheduled: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    paused: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function TripShow({ trip, locations = [], currencies = [] }) {
    const [activeTab, setActiveTab] = useState('overview');

    const tabs = [
        { key: 'overview', label: 'Overview', icon: Truck },
        { key: 'stops', label: 'Trip Stops', icon: MapPin },
        { key: 'fuel-expenses', label: 'Fuel Records', icon: Fuel },
    ];

    return (
        <AppLayout title={`Trip: ${trip.trip_number}`}>
            <Head title={`Trip: ${trip.trip_number}`} />
            <div className="space-y-3">
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Transport" subTitle={trip.trip_number} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Trips', href: route('transport.trips.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Link href={route('transport.trips.index')}>
                            <Button variant="secondary" size="md">Back</Button>
                        </Link>
                        <Link href={route('transport.trips.edit', trip.id)}>
                            <Button variant="primary" size="md">
                                <Pencil className="w-4 h-4 mr-1.5" /> Edit
                            </Button>
                        </Link>

                         <a href={route('transport.trips.preview-pdf', trip.id)} target="_blank" rel="noopener noreferrer">
                                <Button variant="outline" size="md"><Eye className="w-4 h-4 mr-1.5" /> Preview PDF</Button>
                            </a>
                            <a href={route('transport.trips.download-pdf', trip.id)}>
                                <Button variant="primary" size="md"><Download className="w-4 h-4 mr-1.5" /> Download PDF</Button>
                            </a>
                            
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                            <Truck className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{trip.trip_number}</h1>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[trip.status]}`}>
                                    {trip.status?.replace('_', ' ')}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1">
                                    <Truck className="w-4 h-4" /> {trip.vehicle?.vehicle_number || 'N/A'}
                                </span>
                                <span className="flex items-center gap-1">
                                    Driver: <span className="font-medium">{trip.driver?.driver_name || 'N/A'}</span>
                                </span>
                                <span className="flex items-center gap-1 font-medium">
                                    {trip.origin} <span className="text-gray-400 mx-1">→</span> {trip.destination}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" /> {trip.start_date ? new Date(trip.start_date).toLocaleDateString() : 'Not started'}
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
                        {activeTab === 'overview' && <OverviewTab trip={trip} />}
                        {activeTab === 'stops' && <StopsTab trip={trip} locations={locations} />}
                        {activeTab === 'fuel-expenses' && <FuelExpensesTab trip={trip} currencies={currencies} />}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}