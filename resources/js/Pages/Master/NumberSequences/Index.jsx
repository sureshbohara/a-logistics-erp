import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react'; 
import { Plus, Search } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import NumberSequencesTable from './NumberSequencesTable';
import NumberSequenceFormModal from './FormModal'; 

export default function NumberSequencesIndex({ sequences }) {
    const [search, setSearch] = useState('');
    
    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = sequences?.data ?? (Array.isArray(sequences) ? sequences : []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(s =>
            s.sequence_type?.toLowerCase().includes(term) ||
            s.prefix?.toLowerCase().includes(term)
        );
    }, [list, search]);

    //  Modal Handlers
    const handleCreate = () => { 
        setEditing(null); 
        setIsModalOpen(true); 
    };
    
    const handleEdit = (sequence) => { 
        setEditing(sequence); 
        setIsModalOpen(true); 
    };
    
    const handleClose = () => { 
        setIsModalOpen(false); 
        setEditing(null); 
    };
    
    const handleSuccess = () => { 
        setIsModalOpen(false); 
        setEditing(null); 
    };

    const handleDelete = (id, name) => {
        if (confirm(`Delete sequence for "${name}"?`)) {
            router.delete(route('master.number-sequences.destroy', id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Number Sequences">
            <Head title="Number Sequences" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Number Sequences" breadcrumbItems={[
                        { label: 'System', href: route('dashboard') },
                        { label: 'Sequences', href: route('master.number-sequences.index') },
                    ]} />
                    
            
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Sequence
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by type or prefix..." value={search}
                            onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

            
                <NumberSequencesTable 
                    sequences={filtered} 
                    onDelete={handleDelete} 
                    onEdit={handleEdit} 
                />
            </div>

         
            <NumberSequenceFormModal 
                isOpen={isModalOpen} 
                onClose={handleClose} 
                editing={editing} 
                onSuccess={handleSuccess} 
            />
        </AppLayout>
    );
}