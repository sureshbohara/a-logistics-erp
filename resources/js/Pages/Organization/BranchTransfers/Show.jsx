import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { ArrowLeft, ArrowLeftRight, Package, Calendar, MapPin, User, CheckCircle, Truck, Clock } from 'lucide-react';
import { TRANSFER_TYPES, TRANSFER_STATUS_COLORS } from '@/constants/options';
import { formatDate, formatDateTime } from '@/utils/date';

export default function BranchTransferShow({ transfer }) {

    const grandTotal = transfer.items?.reduce((sum, item) => {
        return sum + (Number(item.quantity || 0) * Number(item.unit_value || 0));
    }, 0) || 0;

    const handleApprove = () => {
        if (confirm('Are you sure you want to approve this transfer?')) {
            router.post(route('organization.branch-transfers.approve', transfer.id), {}, { preserveScroll: true });
        }
    };

    const handleReceive = () => {
        if (confirm('Confirm receipt of this transfer?')) {
            router.post(route('organization.branch-transfers.receive', transfer.id), {}, { preserveScroll: true });
        }
    };

    const getTransferTypeLabel = (type) => {
        const found = TRANSFER_TYPES.find(t => t.value === type);
        return found ? found.label : type?.replace('_', ' ');
    };


    const getUserName = (user) => {
        if (!user) return 'System / Unknown';
        return user.name || user.username || user.email || 'Unknown';
    };

    return (
        <AppLayout title={`Transfer ${transfer.transfer_number}`}>
            <Head title={`Transfer ${transfer.transfer_number}`} />
            <div className="space-y-4">
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Organization" subTitle={`Transfer ${transfer.transfer_number}`} breadcrumbItems={[
                        { label: 'Organization', href: route('dashboard') },
                        { label: 'Transfers', href: route('organization.branch-transfers.index') },
                        { label: transfer.transfer_number }
                    ]} />
                    <div className="flex items-center gap-2">
                        <Link href={route('organization.branch-transfers.index')}>
                            <Button variant="secondary" size="md"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List</Button>
                        </Link>
                        {transfer.status === 'draft' && (
                            <Button variant="primary" size="md" onClick={handleApprove}><CheckCircle className="w-4 h-4 mr-1.5" /> Approve</Button>
                        )}
                        {transfer.status === 'approved' && (
                            <Button variant="primary" size="md" onClick={handleReceive}><Truck className="w-4 h-4 mr-1.5" /> Mark as Received</Button>
                        )}
                    </div>
                </div>

                <div className={`card p-4 border-l-4 ${transfer.status === 'draft' ? 'border-l-gray-400 bg-gray-50 dark:bg-gray-900/20' : transfer.status === 'approved' ? 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-l-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'}`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold capitalize ${TRANSFER_STATUS_COLORS[transfer.status] || TRANSFER_STATUS_COLORS.draft}`}>
                                {transfer.status.replace('_', ' ')}
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-400">Transfer #{transfer.transfer_number}</span>
                        </div>

                        <div className="text-sm text-gray-500 dark:text-gray-400">Created {formatDate(transfer.created_at)}</div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-3">
                                <ArrowLeftRight className="w-5 h-5 text-emerald-600" /> Transfer Details
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <InfoRow icon={MapPin} label="From Branch" value={transfer.from_branch?.branch_name || '—'} />
                                <InfoRow icon={MapPin} label="To Branch" value={transfer.to_branch?.branch_name || '—'} />
                                <InfoRow icon={Package} label="Transfer Type" value={getTransferTypeLabel(transfer.transfer_type)} />
                                <InfoRow icon={Calendar} label="Transfer Date" value={formatDate(transfer.transfer_date)} />
                                <InfoRow icon={Clock} label="Expected Arrival" value={formatDate(transfer.expected_arrival_date) || '—'} />
                                <InfoRow icon={Calendar} label="Received Date" value={formatDate(transfer.received_date) || '—'} />
                            </div>
                            {transfer.remarks && (
                                <div className="mt-5 pt-5 border-t border-gray-200 dark:border-slate-700">
                                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Remarks</p>
                                    <p className="text-sm text-gray-700 dark:text-gray-300">{transfer.remarks}</p>
                                </div>
                            )}
                        </div>

                        <div className="card p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-3">
                                    <Package className="w-5 h-5 text-emerald-600" /> Items Transferred
                                </h2>
                                <span className="text-sm text-gray-500 dark:text-gray-400">{transfer.items?.length || 0} item(s)</span>
                            </div>
                            
                            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                                <table className="w-full text-sm">
                                    <thead className="bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100 dark:from-slate-700/60 dark:via-slate-800/40 dark:to-slate-700/60 border-b border-slate-200 dark:border-slate-600">
                                        <tr>
                                            <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">#</th>
                                            <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Type</th>
                                            <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Name / Description</th>
                                            <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider w-16">Qty</th>
                                            <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider w-16">Unit</th>
                                            <th className="px-3 py-2.5 text-right text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider w-24">Value</th>
                                            <th className="px-3 py-2.5 text-right text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider w-24">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                                        {transfer.items && transfer.items.length > 0 ? (
                                            transfer.items.map((item, index) => {
                                    
                                                const lineTotal = Number(item.quantity || 0) * Number(item.unit_value || 0);
                                                return (
                                                    <tr key={item.id || index} className={`${index % 2 === 0 ? 'bg-white dark:bg-slate-800/30' : 'bg-slate-50/50 dark:bg-slate-800/50'}`}>
                                                        <td className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400">{index + 1}</td>
                                                        <td className="px-3 py-2 text-xs capitalize">{item.item_type?.replace('_', ' ')}</td>
                                                        <td className="px-3 py-2 text-sm text-gray-900 dark:text-white">{item.item_name || '—'}</td>
                                                        <td className="px-3 py-2 text-xs font-mono">{Number(item.quantity).toFixed(3)}</td>
                                                        <td className="px-3 py-2 text-xs">{item.unit || '—'}</td>
                                                        <td className="px-3 py-2 text-xs font-mono text-right text-gray-600 dark:text-gray-300">{Number(item.unit_value).toFixed(2)}</td>
                                                        <td className="px-3 py-2 text-xs font-mono text-right font-semibold text-emerald-600 dark:text-emerald-400">
                                                            {lineTotal.toFixed(2)}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        ) : (
                                            <tr><td colSpan="7" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No items in this transfer</td></tr>
                                        )}
                                    </tbody>
                                    <tfoot className="bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-700/60 dark:to-slate-800/40 border-t-2 border-slate-300 dark:border-slate-600">
                                        <tr>
                                            <td colSpan="6" className="px-3 py-2.5 text-right text-sm font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Grand Total</td>
                                            <td className="px-3 py-2.5 font-mono text-sm font-bold text-right text-emerald-700 dark:text-emerald-400">{grandTotal.toFixed(2)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-1">
                        <div className="card p-6 lg:sticky lg:top-24 space-y-4">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-3">
                                <User className="w-5 h-5 text-emerald-600" /> Audit Trail
                            </h2>

                            <AuditItem icon={User} label="Requested By" name={getUserName(transfer.requested_by)} date={transfer.created_at} color="blue" />
                            
                            {transfer.approved_by && (
                                <AuditItem icon={CheckCircle} label="Approved By" name={getUserName(transfer.approved_by)} date={transfer.approved_at} color="emerald" />
                            )}

                            {transfer.received_by && (
                                <AuditItem icon={Truck} label="Received By" name={getUserName(transfer.received_by)} date={transfer.received_date} color="purple" />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function InfoRow({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-gray-100 dark:bg-slate-700 flex-shrink-0">
                <Icon className="w-4 h-4 text-gray-600 dark:text-gray-300" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</p>
                <p className="text-sm text-gray-900 dark:text-white mt-0.5 break-words">{value}</p>
            </div>
        </div>
    );
}

function AuditItem({ icon: Icon, label, name, date, color = 'blue' }) {
    const colorClasses = {
        blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400',
        emerald: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400',
        purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400',
    };
    return (
        <div className={`p-3 rounded-lg border ${colorClasses[color]}`}>
            <div className="flex items-center gap-2 mb-1">
                <Icon className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
            </div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{name}</p>
            {date && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{formatDateTime(date)}</p>}
        </div>
    );
}