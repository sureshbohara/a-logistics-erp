import { Link } from '@inertiajs/react';
import {
    Eye,
    Pencil,
    Trash2,
    Briefcase,
    User,
    Plane,
    Ship,
    Truck,
    Package,
} from 'lucide-react';

import { JOB_STATUS_OPTIONS } from '@/constants/options';
import { formatDisplayDate } from '@/utils/date';
const STATUS_STYLES = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    open: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    in_progress: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    pending_approval: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    closed: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const PRIORITY_STYLES = {
    low: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
    medium: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300',
    high: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300',
    urgent: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-300',
};

const MODE_ICONS = {
    air: Plane,
    sea: Ship,
    land: Truck,
    multimodal: Package,
};

export default function JobsTable({ jobs = [], onDelete, onStatus }) {

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px]">

                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Job #</th>
                            <th className="table-th">Customer</th>
                            <th className="table-th">Service</th>
                            <th className="table-th">Assigned To</th>
                            <th className="table-th">Priority</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">

                        {jobs.length > 0 ? jobs.map((job) => {

                            const ModeIcon = MODE_ICONS[job.shipment_mode] || Briefcase;

                            return (
                                <tr
                                    key={job.id}
                                    className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors"
                                >

                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            <Briefcase className="w-4 h-4 text-blue-600" />

                                            <div>
                                                <p className="font-medium text-sm text-gray-900 dark:text-white font-mono">
                                                    {job.job_number}
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    {formatDisplayDate(job.job_date)}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            <User className="w-3.5 h-3.5 text-emerald-600" />

                                            <div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {job.customer?.company_name ||
                                                        job.customer?.contact_person ||
                                                        '—'}
                                                </p>

                                                <p className="text-xs text-gray-500 font-mono">
                                                    {job.customer?.customer_code}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="table-td">
                                        <div className="flex items-center gap-1.5">
                                            <ModeIcon className="w-3.5 h-3.5 text-gray-500" />

                                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                                {job.service_type}
                                            </p>
                                        </div>

                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {job.job_title}
                                        </p>
                                    </td>

                                    <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                        {job.assigned_employee
                                            ? `${job.assigned_employee.first_name} ${job.assigned_employee.last_name}`
                                            : '—'}
                                    </td>

                                    <td className="table-td">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            PRIORITY_STYLES[job.priority] || PRIORITY_STYLES.medium
                                        }`}>
                                            {job.priority}
                                        </span>
                                    </td>

                                    {/* STATUS DROPDOWN */}
                                    <td className="table-td">
                                        <select
                                            value={job.status || 'draft'}
                                            onChange={(e) => onStatus(job.id, e.target.value)}
                                            className={`text-xs font-medium px-3 py-2 rounded-lg border-0 cursor-pointer focus:ring-2 focus:ring-blue-500 ${
                                                STATUS_STYLES[job.status] || STATUS_STYLES.draft
                                            }`}
                                        >
                                            {JOB_STATUS_OPTIONS.map((status) => (
                                                <option
                                                    key={status.value}
                                                    value={status.value}
                                                >
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                    </td>

                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">

                                            <Link
                                                href={route('jobs.show', job.id)}
                                                className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800 transition-colors"
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                            </Link>

                                            <Link
                                                href={route('jobs.edit', job.id)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors"
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                            </Link>

                                            <button
                                                onClick={() => onDelete(job.id, job.job_number)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            );

                        }) : (

                            <tr>
                                <td colSpan="7" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                    <Briefcase className="w-12 h-12 mx-auto mb-2 opacity-20" />

                                    <p className="text-sm font-medium">
                                        No jobs found
                                    </p>

                                    <p className="text-xs mt-1">
                                        Create your first job to get started.
                                    </p>
                                </td>
                            </tr>

                        )}

                    </tbody>
                </table>
            </div>
        </div>
    );
}