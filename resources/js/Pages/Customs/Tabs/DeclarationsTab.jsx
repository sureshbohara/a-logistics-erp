import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, ClipboardList } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import DeclarationModal from '../Partials/DeclarationModal';
import { formatDisplayDate, formatNumber } from '@/utils/date';

const STATUS_STYLES = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    submitted: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    under_review: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    amended: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
};

export default function DeclarationsTab({ customsCase, currencies = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const declarations = customsCase.declarations ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this declaration?')) {
            router.delete(route('customs.cases.declarations.destroy', [customsCase.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Declarations ({declarations.length})</h3>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Declaration
                </Button>
            </div>

            {declarations.length > 0 ? (
                <div className="space-y-3">
                    {declarations.map((d) => (
                        <div key={d.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <p className="font-medium text-sm font-mono">{d.declaration_number}</p>
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold capitalize ${STATUS_STYLES[d.declaration_status]}`}>
                                            {d.declaration_status?.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">Date: {formatDisplayDate(d.declaration_date)}</p>
                                    <p className="text-sm font-semibold mt-2">
                                        {d.currency?.code} {formatNumber(d.declared_value, 2)}
                                    </p>
                                    {d.customs_reference && <p className="text-xs text-gray-500">Ref: {d.customs_reference}</p>}
                                </div>
                                <button onClick={() => handleDelete(d.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No declarations yet</p>
                </div>
            )}

            <DeclarationModal isOpen={modalOpen} onClose={() => setModalOpen(false)} customsCase={customsCase} currencies={currencies} />
        </div>
    );
}