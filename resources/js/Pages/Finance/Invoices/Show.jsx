import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { 
    Receipt, 
    Pencil, 
    ArrowLeft, 
    User, 
    Calendar, 
    Eye,       
    Download   
} from 'lucide-react';
import { formatDisplayDate } from '@/Utils/date';

const STATUS_STYLES = {
    draft: 'bg-gray-100 text-gray-700',
    sent: 'bg-blue-100 text-blue-700',
    partial: 'bg-amber-100 text-amber-700',
    paid: 'bg-emerald-100 text-emerald-700',
    overdue: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-200 text-gray-600',
    written_off: 'bg-purple-100 text-purple-700',
};

export default function InvoiceShow({ invoice }) {
    return (
        <AppLayout title="Invoice Details">
            <Head title={invoice.invoice_number} />
            <div className="space-y-3">
                
      
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Finance" 
                        subTitle={invoice.invoice_number} 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Invoices', href: route('finance.invoices.index') },
                        ]} 
                    />
                    
                    <div className="flex flex-wrap gap-2">
                        <Link href={route('finance.invoices.index')}>
                            <Button variant="secondary" size="md">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>

                        <Link href={route('finance.invoices.edit', invoice.id)}>
                            <Button variant="primary" size="md">
                                <Pencil className="w-4 h-4 mr-1.5" /> Edit
                            </Button>
                        </Link>

                    
                        <a 
                            href={route('finance.invoices.preview-pdf', invoice.id)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                        >
                            <Button variant="outline" size="md">
                                <Eye className="w-4 h-4 mr-1.5" /> Preview PDF
                            </Button>
                        </a>

                
                        <a href={route('finance.invoices.download-pdf', invoice.id)}>
                            <Button variant="primary" size="md">
                                <Download className="w-4 h-4 mr-1.5" /> Download PDF
                            </Button>
                        </a>
                    </div>
                </div>

             
                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                            <Receipt className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold font-mono text-gray-900 dark:text-white">
                                    {invoice.invoice_number}
                                </h1>
                                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[invoice.status]}`}>
                                    {invoice.status}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1">
                                    <User className="w-4 h-4" /> 
                                    {invoice.customer?.company_name || invoice.customer?.contact_person}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" /> 
                                    Date: {formatDisplayDate(invoice.invoice_date)}
                                </span>
                                {invoice.due_date && (
                                    <span className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4" /> 
                                        Due: {formatDisplayDate(invoice.due_date)}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-gray-500">Total</p>
                            <p className="text-2xl font-bold text-emerald-600">
                                {invoice.currency?.code} {Number(invoice.total_amount).toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                Balance: {Number(invoice.balance_amount).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>

     
                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Line Items ({invoice.items?.length || 0})
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th text-left">#</th>
                                    <th className="table-th text-left">Item</th>
                                    <th className="table-th text-left">Type</th>
                                    <th className="table-th text-right">Qty</th>
                                    <th className="table-th text-left">Unit</th>
                                    <th className="table-th text-right">Unit Price</th>
                                    <th className="table-th text-right">Disc.</th>
                                    <th className="table-th text-right">Tax</th>
                                    <th className="table-th text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {invoice.items?.map((item, i) => (
                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td text-sm">{i + 1}</td>
                                        <td className="table-td">
                                            <p className="font-medium text-sm text-gray-900 dark:text-white">
                                                {item.item_name}
                                            </p>
                                            {item.description && (
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    {item.description}
                                                </p>
                                            )}
                                        </td>
                                        <td className="table-td">
                                            <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                                                item.item_type === 'inventory' 
                                                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' 
                                                    : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                            }`}>
                                                {item.item_type}
                                            </span>
                                        </td>
                                        <td className="table-td text-right text-sm">{item.quantity}</td>
                                        <td className="table-td text-sm">{item.unit}</td>
                                        <td className="table-td text-right text-sm">
                                            {Number(item.unit_price).toFixed(2)}
                                        </td>
                                        <td className="table-td text-right text-sm text-red-600">
                                            -{Number(item.discount).toFixed(2)}
                                        </td>
                                        <td className="table-td text-right text-sm">
                                            {item.tax_rate}%
                                        </td>
                                        <td className="table-td text-right font-semibold">
                                            {Number(item.total).toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-gray-50 dark:bg-slate-800">
                                <tr>
                                    <td colSpan="8" className="table-td text-right font-medium text-gray-700 dark:text-gray-300">
                                        Subtotal:
                                    </td>
                                    <td className="table-td text-right font-medium text-gray-900 dark:text-white">
                                        {Number(invoice.subtotal).toFixed(2)}
                                    </td>
                                </tr>
                                <tr>
                                    <td colSpan="8" className="table-td text-right font-medium text-gray-700 dark:text-gray-300">
                                        Discount:
                                    </td>
                                    <td className="table-td text-right font-medium text-red-600">
                                        -{Number(invoice.discount_amount).toFixed(2)}
                                    </td>
                                </tr>
                                <tr>
                                    <td colSpan="8" className="table-td text-right font-medium text-gray-700 dark:text-gray-300">
                                        Tax:
                                    </td>
                                    <td className="table-td text-right font-medium text-gray-900 dark:text-white">
                                        {Number(invoice.tax_amount).toFixed(2)}
                                    </td>
                                </tr>
                                <tr className="border-t-2 border-gray-300 dark:border-slate-600">
                                    <td colSpan="8" className="table-td text-right font-bold text-lg text-gray-900 dark:text-white">
                                        Total:
                                    </td>
                                    <td className="table-td text-right font-bold text-lg text-emerald-600">
                                        {invoice.currency?.code} {Number(invoice.total_amount).toFixed(2)}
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