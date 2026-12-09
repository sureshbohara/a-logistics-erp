import React, { useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    FileText, Search, Download, Eye, Trash2, Filter,
    File, Image as ImageIcon, FileSpreadsheet, HardDrive,
    Calendar, User, X
} from 'lucide-react';

const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const getFileIcon = (mimeType) => {
    if (mimeType?.startsWith('image/')) return { icon: ImageIcon, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' };
    if (mimeType === 'application/pdf') return { icon: FileText, color: 'text-red-600 bg-red-100 dark:bg-red-900/30' };
    if (mimeType?.includes('spreadsheet') || mimeType?.includes('excel')) return { icon: FileSpreadsheet, color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30' };
    return { icon: File, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' };
};

export default function DocumentsIndex({ documents, filters = {}, documentTypes = [], stats }) {
    const [search, setSearch] = useState(filters.search || '');
    const [type, setType] = useState(filters.type || '');
    const [uploadableType, setUploadableType] = useState(filters.uploadable_type || '');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');

    const applyFilters = () => {
        router.get(route('master.documents.index'), {
            search, type, uploadable_type: uploadableType,
            date_from: dateFrom, date_to: dateTo,
        }, { preserveState: true, preserveScroll: true });
    };

    const resetFilters = () => {
        setSearch(''); setType(''); setUploadableType('');
        setDateFrom(''); setDateTo('');
        router.get(route('master.documents.index'), {}, { preserveState: true });
    };

    const handleDelete = (id, name) => {
        if (confirm(`Delete document "${name}"? This cannot be undone.`)) {
            router.delete(route('master.documents.destroy', id), { preserveScroll: true });
        }
    };

    const hasActiveFilters = search || type || uploadableType || dateFrom || dateTo;
    const list = documents?.data ?? [];

    return (
        <AppLayout title="Document Manager">
            <Head title="Document Manager" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Master Data"
                        subTitle="Document Manager"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Documents', href: route('master.documents.index') },
                        ]}
                    />
                </div>

             
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="card p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                <HardDrive className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Total Files</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">{stats?.total_files || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div className="card p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                                <ImageIcon className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Images</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">{stats?.images || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div className="card p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                                <FileText className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">PDFs</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">{stats?.pdfs || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div className="card p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Others</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">{stats?.others || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div className="card p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                                <HardDrive className="w-5 h-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Total Size</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">{formatFileSize(stats?.total_size || 0)}</p>
                            </div>
                        </div>
                    </div>
                </div>

     
                <div className="card p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <Filter className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filters</h3>
                        {hasActiveFilters && (
                            <button onClick={resetFilters} className="ml-auto text-xs text-red-600 hover:text-red-700 flex items-center gap-1">
                                <X className="w-3 h-3" /> Clear All
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
                        <div className="relative lg:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by filename..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>

                        <select value={type} onChange={(e) => { setType(e.target.value); applyFilters(); }} className="inputClass">
                            <option value="">All File Types</option>
                            <option value="image">Images</option>
                            <option value="application/pdf">PDF</option>
                            <option value="application/vnd">Spreadsheets</option>
                        </select>

                        <select value={uploadableType} onChange={(e) => { setUploadableType(e.target.value); applyFilters(); }} className="inputClass">
                            <option value="">All Modules</option>
                            {documentTypes.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>

                        <button onClick={applyFilters} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                            <Search className="w-4 h-4" /> Apply
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} onBlur={applyFilters} className="inputClass" placeholder="From Date" />
                        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} onBlur={applyFilters} className="inputClass" placeholder="To Date" />
                    </div>
                </div>

                {/* Documents List */}
                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-gray-50 dark:bg-slate-700/40 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th text-left">File Name</th>
                                    <th className="table-th text-left">Module</th>
                                    <th className="table-th text-left">Uploaded By</th>
                                    <th className="table-th text-left">Size</th>
                                    <th className="table-th text-left">Uploaded</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? (
                                    list.map((doc) => {
                                        const { icon: Icon, color } = getFileIcon(doc.mime_type);
                                        return (
                                            <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                                <td className="table-td">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded-lg ${color}`}>
                                                            <Icon className="w-5 h-5" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-[300px]">
                                                                {doc.original_name}
                                                            </p>
                                                            <p className="text-xs text-gray-500 font-mono">{doc.extension?.toUpperCase()}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="table-td">
                                                    <span className="text-xs px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium">
                                                        {doc.uploadable_type ? doc.uploadable_type.split('\\').pop() : 'General'}
                                                    </span>
                                                </td>
                                                <td className="table-td">
                                                    <div className="flex items-center gap-2">
                                                        <User className="w-3.5 h-3.5 text-gray-400" />
                                                        <span className="text-sm text-gray-700 dark:text-gray-300">
                                                            {doc.uploader?.username || 'System'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-400">
                                                    {formatFileSize(doc.file_size)}
                                                </td>
                                                <td className="table-td">
                                                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                                        <Calendar className="w-3.5 h-3.5" />
                                                        {new Date(doc.uploaded_at || doc.created_at).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="table-td">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <a href={route('documents.preview', doc.id)} target="_blank" rel="noopener noreferrer" className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors" title="Preview">
                                                            <Eye className="w-4 h-4" />
                                                        </a>
                                                        <a href={route('documents.download', doc.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded transition-colors" title="Download">
                                                            <Download className="w-4 h-4" />
                                                        </a>
                                                        <button onClick={() => handleDelete(doc.id, doc.original_name)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors" title="Delete">
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-12 text-center">
                                            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No documents found</p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {hasActiveFilters ? 'Try adjusting your filters' : 'Documents will appear here as they are uploaded'}
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {documents?.last_page > 1 && (
                        <div className="flex justify-center gap-1 mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                            {documents.links?.map((link, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true, preserveScroll: true })}
                                    disabled={!link.url}
                                    className={`px-3 py-1.5 rounded text-sm ${
                                        link.active 
                                            ? 'bg-blue-600 text-white' 
                                            : link.url 
                                                ? 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                                                : 'bg-gray-50 dark:bg-slate-800 text-gray-400 cursor-not-allowed'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}