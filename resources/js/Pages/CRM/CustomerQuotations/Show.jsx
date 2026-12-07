import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDate } from '@/Utils/date';
import {
    FileSpreadsheet,
    Pencil,
    ArrowLeft,
    User,
    MapPin,
    Calendar,
    Package,
    Plane,
    Ship,
    Truck,
    ArrowRight,
    CheckCircle2,
    Briefcase,
    Clock,
} from 'lucide-react';

const STATUS_STYLES = {
    draft:     'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    sent:      'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    accepted:  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rejected:  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    expired:   'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    converted: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
};

const SHIPMENT_MODE_ICONS = { air: Plane, sea: Ship, land: Truck, multimodal: Package };
const SHIPMENT_MODE_LABELS = {
    air: 'Air Freight',
    sea: 'Sea Freight',
    land: 'Land Transport',
    multimodal: 'Multimodal',
};

export default function CustomerQuotationShow({ quotation }) {
    const isConverted = !!quotation.converted_job_id;

    const handleConvert = () => {
        if (confirm('Convert this quotation to a job? This action cannot be undone.')) {
            router.post(route('crm.customer-quotations.convert', quotation.id));
        }
    };

    const ShipmentIcon = SHIPMENT_MODE_ICONS[quotation.shipment_mode] || Package;
    const currencyCode = quotation.currency?.code || 'USD';

    return (
        <AppLayout title="Quotation Details">
            <Head title={quotation.quotation_number} />
            <div className="space-y-4">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="CRM"
                        subTitle={quotation.quotation_number}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Quotations', href: route('crm.customer-quotations.index') },
                        ]}
                    />
                    <div className="flex gap-2 flex-wrap">
                        <Link href={route('crm.customer-quotations.index')}>
                            <Button variant="secondary" size="md">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                        {!isConverted && quotation.status !== 'converted' && (
                            <>
                                <Button variant="primary" size="md" onClick={handleConvert}>
                                    <Briefcase className="w-4 h-4 mr-1.5" /> Convert to Job
                                </Button>
                                <Link href={route('crm.customer-quotations.edit', quotation.id)}>
                                    <Button variant="secondary" size="md">
                                        <Pencil className="w-4 h-4 mr-1.5" /> Edit
                                    </Button>
                                </Link>
                            </>
                        )}
                        {isConverted && (
                            <Link href={route('jobs.show', quotation.converted_job_id)}>
                                <Button variant="primary" size="md">
                                    <CheckCircle2 className="w-4 h-4 mr-1.5" /> View Job
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Hero card */}
                <div className="card p-6">
                    <div className="flex items-start gap-5 flex-wrap">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                            <FileSpreadsheet className="w-8 h-8" />
                        </div>
                        <div className="flex-1 min-w-[200px]">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                                    {quotation.quotation_number}
                                </h1>
                                <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[quotation.status]}`}
                                >
                                    {quotation.status?.replace('_', ' ')}
                                </span>
                                {isConverted && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                                        <CheckCircle2 className="w-3 h-3" /> Converted
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-300">
                                {quotation.customer && (
                                    <span className="flex items-center gap-1">
                                        <User className="w-4 h-4" />
                                        {quotation.customer.company_name ||
                                            quotation.customer.contact_person}
                                    </span>
                                )}
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    {formatDate(quotation.quotation_date)}
                                </span>
                                <span className="flex items-center gap-1">
                                    <ShipmentIcon className="w-4 h-4" />
                                    {SHIPMENT_MODE_LABELS[quotation.shipment_mode] ||
                                        quotation.shipment_mode}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 mt-1 capitalize">
                                {quotation.service_type?.replace(/_/g, ' ')}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-gray-500">Total Amount</p>
                            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                {currencyCode} {Number(quotation.total_amount || 0).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Route */}
                    <div className="card p-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <MapPin className="w-4 h-4" /> Route
                        </h3>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500">Origin</p>
                                <p className="font-medium">
                                    {quotation.origin_location?.location_name || '—'}
                                </p>
                                <p className="text-xs text-gray-500 font-mono">
                                    {quotation.origin_location?.location_code}
                                </p>
                            </div>
                            <ArrowRight className="w-5 h-5 text-gray-400" />
                            <div className="text-right">
                                <p className="text-xs text-gray-500">Destination</p>
                                <p className="font-medium">
                                    {quotation.destination_location?.location_name || '—'}
                                </p>
                                <p className="text-xs text-gray-500 font-mono">
                                    {quotation.destination_location?.location_code}
                                </p>
                            </div>
                        </div>
                        {quotation.incoterm && (
                            <div className="mt-4 pt-3 border-t border-gray-200 dark:border-slate-700">
                                <p className="text-xs text-gray-500">Incoterm</p>
                                <p className="font-medium">{quotation.incoterm}</p>
                            </div>
                        )}
                    </div>

                    {/* Cargo */}
                    <div className="card p-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                            Cargo
                        </h3>
                        <div className="space-y-2 text-sm">
                            {quotation.gross_weight && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Weight:</span>
                                    <span className="font-medium">
                                        {quotation.gross_weight} kg
                                    </span>
                                </div>
                            )}
                            {quotation.volume_cbm && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Volume:</span>
                                    <span className="font-medium">{quotation.volume_cbm} CBM</span>
                                </div>
                            )}
                            {quotation.cargo_description && (
                                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-slate-700">
                                    <p className="text-xs text-gray-500 mb-1">Description</p>
                                    <p className="text-sm">{quotation.cargo_description}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Terms */}
                    <div className="card p-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                            Terms
                        </h3>
                        <div className="space-y-2 text-sm">
                            {quotation.payment_term && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Payment:</span>
                                    <span className="font-medium">
                                        {quotation.payment_term.term_name}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span className="text-gray-500 flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> Valid Until:
                                </span>
                                <span className="font-medium">
                                    {quotation.valid_until
                                        ? formatDate(quotation.valid_until)
                                        : '—'}
                                </span>
                            </div>
                            {quotation.terms && (
                                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-slate-700">
                                    <p className="text-xs text-gray-500 mb-1">Notes</p>
                                    <p className="text-sm whitespace-pre-line">
                                        {quotation.terms}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Items Table */}
                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <Package className="w-5 h-5 text-blue-600" /> Line Items (
                            {quotation.items?.length || 0})
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/40">
                                <tr>
                                    <th className="table-th">#</th>
                                    <th className="table-th">Item</th>
                                    <th className="table-th text-right">Qty</th>
                                    <th className="table-th">Unit</th>
                                    <th className="table-th text-right">Unit Price</th>
                                    <th className="table-th text-right">Discount</th>
                                    <th className="table-th text-right">Tax</th>
                                    <th className="table-th text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {quotation.items?.map((item, i) => (
                                    <tr
                                        key={item.id}
                                        className="hover:bg-gray-50 dark:hover:bg-slate-700/40"
                                    >
                                        <td className="table-td text-sm">{i + 1}</td>
                                        <td className="table-td">
                                            <p className="font-medium text-sm">
                                                {item.item_name}
                                            </p>
                                            {item.description && (
                                                <p className="text-xs text-gray-500">
                                                    {item.description}
                                                </p>
                                            )}
                                        </td>
                                        <td className="table-td text-right text-sm">
                                            {item.quantity}
                                        </td>
                                        <td className="table-td text-sm">{item.unit}</td>
                                        <td className="table-td text-right text-sm">
                                            {Number(item.unit_price).toFixed(2)}
                                        </td>
                                        <td className="table-td text-right text-sm text-red-600">
                                            -{Number(item.discount || 0).toFixed(2)}
                                        </td>
                                        <td className="table-td text-right text-sm">
                                            {item.tax?.tax_name} ({item.tax_rate}%) ={' '}
                                            {Number(item.tax_amount || 0).toFixed(2)}
                                        </td>
                                        <td className="table-td text-right text-sm font-semibold">
                                            {Number(item.total || 0).toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-gray-50 dark:bg-slate-900/40">
                                <tr>
                                    <td colSpan="7" className="table-td text-right font-medium">
                                        Subtotal:
                                    </td>
                                    <td className="table-td text-right font-medium">
                                        {Number(quotation.subtotal || 0).toFixed(2)}
                                    </td>
                                </tr>
                                <tr>
                                    <td colSpan="7" className="table-td text-right font-medium">
                                        Discount:
                                    </td>
                                    <td className="table-td text-right font-medium text-red-600">
                                        -{Number(quotation.discount_amount || 0).toFixed(2)}
                                    </td>
                                </tr>
                                <tr>
                                    <td colSpan="7" className="table-td text-right font-medium">
                                        Tax:
                                    </td>
                                    <td className="table-td text-right font-medium">
                                        {Number(quotation.tax_amount || 0).toFixed(2)}
                                    </td>
                                </tr>
                                <tr className="border-t-2 border-gray-300 dark:border-slate-600">
                                    <td colSpan="7" className="table-td text-right font-bold text-lg">
                                        Total:
                                    </td>
                                    <td className="table-td text-right font-bold text-lg text-emerald-600">
                                        {currencyCode}{' '}
                                        {Number(quotation.total_amount || 0).toFixed(2)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}