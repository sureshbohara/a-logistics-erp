import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Truck, Fuel, Wrench, DollarSign, Filter, TrendingUp } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const formatCurrency = (amount) => {
    return `NPR ${parseFloat(amount || 0).toLocaleString()}`;
};

export default function VehicleUtilizationIndex({ filters = {}, data }) {
    const [filterData, setFilterData] = useState({
        date_from: filters.date_from || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        date_to: filters.date_to || new Date().toISOString().split('T')[0],
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.vehicle-utilization.index'), filterData, { 
            preserveState: true, 
            preserveScroll: true 
        });
    };

    const summaryCards = [
        { 
            name: 'Active Vehicles', 
            value: data?.summary?.total_vehicles || 0, 
            icon: Truck, 
            color: 'from-blue-500 to-blue-600' 
        },
        { 
            name: 'Total Trips', 
            value: data?.summary?.total_trips || 0, 
            icon: TrendingUp, 
            color: 'from-purple-500 to-purple-600' 
        },
        { 
            name: 'Total Distance', 
            value: `${data?.summary?.total_distance || 0} km`, 
            icon: Truck, 
            color: 'from-emerald-500 to-emerald-600' 
        },
        { 
            name: 'Total Operating Cost', 
            value: formatCurrency(data?.summary?.total_operating_cost), 
            icon: DollarSign, 
            color: 'from-red-500 to-red-600' 
        },
    ];

    return (
        <AppLayout title="Vehicle Utilization Report">
            <Head title="Vehicle Utilization" />
            <div className="space-y-3">
                <Breadcrumb title="Reports" subTitle="Vehicle Utilization" breadcrumbItems={[
                    { label: 'Dashboard', href: route('dashboard') },
                    { label: 'Vehicle Utilization', href: route('reports.vehicle-utilization.index') },
                ]} />

                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormInput 
                            label="From Date" 
                            name="date_from" 
                            type="date" 
                            value={filterData.date_from} 
                            onChange={(v) => setFilterData({ ...filterData, date_from: v })} 
                            required 
                        />
                        <FormInput 
                            label="To Date" 
                            name="date_to" 
                            type="date" 
                            value={filterData.date_to} 
                            onChange={(v) => setFilterData({ ...filterData, date_to: v })} 
                            required 
                        />
                        <div className="flex items-end">
                            <Button type="submit" variant="primary" className="w-full md:w-full py-3">
                                <Filter className="w-4 h-4 mr-1.5" /> Apply Filters
                            </Button>
                        </div>
                    </form>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {summaryCards.map((card, index) => {
                        const Icon = card.icon;
                        return (
                            <div key={index} className="card p-5 hover:shadow-lg transition-shadow">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color} shadow-lg`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <p className="text-sm text-gray-500 font-medium">{card.name}</p>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                    {card.value}
                                </h3>
                            </div>
                        );
                    })}
                </div>

                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                            <Truck className="w-5 h-5 text-blue-500" /> Vehicle-wise Breakdown
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px]">
                            <thead className="bg-blue-50 dark:bg-blue-900/20">
                                <tr>
                                    <th className="table-th text-left">Vehicle</th>
                                    <th className="table-th text-left">Type</th>
                                    <th className="table-th text-right">Trips</th>
                                    <th className="table-th text-right">Distance (km)</th>
                                    <th className="table-th text-right">Fuel (L)</th>
                                    <th className="table-th text-right">Fuel Cost</th>
                                    <th className="table-th text-right">Maintenance</th>
                                    <th className="table-th text-right">Other Exp.</th>
                                    <th className="table-th text-right font-bold">Total Cost</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {data?.vehicles?.map((vehicle) => (
                                    <tr key={vehicle.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {vehicle.vehicle_number}
                                            </p>
                                            <p className="text-xs text-gray-500">{vehicle.branch}</p>
                                        </td>
                                        <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                            {vehicle.vehicle_type}
                                        </td>
                                        <td className="table-td text-right font-semibold text-blue-600">
                                            {vehicle.total_trips}
                                        </td>
                                        <td className="table-td text-right text-gray-700 dark:text-gray-300">
                                            {vehicle.total_distance_km}
                                        </td>
                                        <td className="table-td text-right text-gray-700 dark:text-gray-300">
                                            {vehicle.fuel_liters}
                                        </td>
                                        <td className="table-td text-right text-red-600">
                                            {formatCurrency(vehicle.fuel_cost)}
                                        </td>
                                        <td className="table-td text-right text-orange-600">
                                            {formatCurrency(vehicle.maintenance_cost)}
                                        </td>
                                        <td className="table-td text-right text-gray-600 dark:text-gray-400">
                                            {formatCurrency(vehicle.other_expenses)}
                                        </td>
                                        <td className="table-td text-right font-bold text-gray-900 dark:text-white">
                                            {formatCurrency(vehicle.total_cost)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}