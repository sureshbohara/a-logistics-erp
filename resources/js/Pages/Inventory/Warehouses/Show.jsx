import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    Warehouse,
    MapPin,
    User,
    Package,
    ArrowLeft,
    Box,
} from 'lucide-react';

const formatNumber = (num, decimals = 2) => {
    if (num === null || num === undefined) {
        return '—';
    }

    return parseFloat(num).toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};

export default function WarehouseShow({ warehouse }) {
    return (
        <AppLayout title={`Warehouse: ${warehouse.name}`}>
            <Head title={warehouse.name} />

            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Inventory"
                        subTitle={warehouse.name}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            {
                                label: 'Warehouses',
                                href: route('inventory.warehouses.index'),
                            },
                        ]}
                    />

                    <div className="flex gap-2">
                        <Link href={route('inventory.warehouses.index')}>
                            <Button variant="secondary" size="md">
                                <ArrowLeft className="w-4 h-4 mr-1.5" />
                                Back
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white flex-shrink-0">
                            <Warehouse className="w-8 h-8" />
                        </div>

                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {warehouse.name}
                                </h1>

                                <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        warehouse.is_active
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-gray-100 text-gray-700'
                                    }`}
                                >
                                    {warehouse.is_active
                                        ? 'Active'
                                        : 'Inactive'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">
                                Warehouse Details
                            </h3>

                            <dl className="space-y-3">
                                <div className="flex justify-between text-sm border-b border-gray-100 dark:border-slate-700 pb-2">
                                    <dt className="text-gray-500 flex items-center gap-1">
                                        <MapPin className="w-3.5 h-3.5" />
                                        Location
                                    </dt>
                                    <dd className="text-gray-900 dark:text-white font-medium">
                                        {warehouse.location || '—'}
                                    </dd>
                                </div>

                                <div className="flex justify-between text-sm border-b border-gray-100 dark:border-slate-700 pb-2">
                                    <dt className="text-gray-500 flex items-center gap-1">
                                        <User className="w-3.5 h-3.5" />
                                        Manager
                                    </dt>
                                    <dd className="text-gray-900 dark:text-white font-medium">
                                        {warehouse.manager?.username || '—'}
                                    </dd>
                                </div>

                                <div className="flex justify-between text-sm border-b border-gray-100 dark:border-slate-700 pb-2">
                                    <dt className="text-gray-500">Created</dt>
                                    <dd className="text-gray-900 dark:text-white font-medium">
                                        {new Date(
                                            warehouse.created_at
                                        ).toLocaleDateString()}
                                    </dd>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <dt className="text-gray-500">
                                        Last Updated
                                    </dt>
                                    <dd className="text-gray-900 dark:text-white font-medium">
                                        {new Date(
                                            warehouse.updated_at
                                        ).toLocaleDateString()}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        <div className="card overflow-hidden">
                            <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <Package className="w-5 h-5 text-blue-500" />
                                    Inventory Items (
                                    {warehouse.inventory_items?.length || 0})
                                </h3>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-slate-700/40">
                                        <tr>
                                            <th className="table-th text-left">
                                                Item Name
                                            </th>
                                            <th className="table-th text-left">
                                                Code
                                            </th>
                                            <th className="table-th text-right">
                                                Stock
                                            </th>
                                            <th className="table-th text-right">
                                                Unit Cost
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {warehouse.inventory_items?.length >
                                        0 ? (
                                            warehouse.inventory_items.map(
                                                (item) => (
                                                    <tr
                                                        key={item.id}
                                                        className="hover:bg-gray-50 dark:hover:bg-slate-700/40"
                                                    >
                                                        <td className="table-td font-medium text-gray-900 dark:text-white">
                                                            {item.item_name}
                                                        </td>
                                                        <td className="table-td text-sm font-mono text-gray-500">
                                                            {item.item_code || '—'}
                                                        </td>
                                                        <td className="table-td text-right font-semibold">
                                                            {formatNumber(
                                                                item.current_stock,
                                                                2
                                                            )}{' '}
                                                            {item.unit}
                                                        </td>
                                                        <td className="table-td text-right">
                                                            NPR{' '}
                                                            {formatNumber(
                                                                item.cost_price
                                                            )}
                                                        </td>
                                                    </tr>
                                                )
                                            )
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="4"
                                                    className="px-4 py-8 text-center text-gray-500"
                                                >
                                                    <Box className="w-10 h-10 mx-auto mb-2 opacity-20" />
                                                    <p className="text-sm">
                                                        No inventory items in
                                                        this warehouse.
                                                    </p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                                Manager Info
                            </h3>

                            <div className="space-y-3">
                                {warehouse.manager ? (
                                    <>
                                        <div className="flex items-center gap-2 text-sm">
                                            <User className="w-4 h-4 text-gray-400" />
                                            <span>
                                                {warehouse.manager.username}
                                            </span>
                                        </div>

                                        {warehouse.manager.email && (
                                            <div className="flex items-center gap-2 text-sm">
                                                <span className="text-gray-400">
                                                    📧
                                                </span>
                                                <span className="truncate">
                                                    {warehouse.manager.email}
                                                </span>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <p className="text-sm text-gray-400">
                                        No manager assigned.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}