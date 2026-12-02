import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Clock } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import WorkingHoursTable from './Table';
import WorkingHourEditModal from './EditModal';

export default function WorkingHoursIndex({ workingHours = [] }) {
    const [editing, setEditing] = useState(null);

    const handleEdit = (row) => setEditing(row);
    const handleClose = () => setEditing(null);
    const handleSuccess = () => setEditing(null);

    return (
        <AppLayout title="Working Hours">
            <Head title="Working Hours" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="HR" subTitle="Working Hours" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Working Hours', href: route('hr.working-hours.index') },
                    ]} />
                </div>

                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <Clock className="w-5 h-5 text-blue-600 shrink-0" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                        Configure the weekly schedule. These hours are used to detect late check-ins,
                        half-days, overtime, and to calculate leave working days.
                    </p>
                </div>

                <WorkingHoursTable workingHours={workingHours} onEdit={handleEdit} />

                <WorkingHourEditModal
                    isOpen={!!editing}
                    onClose={handleClose}
                    editing={editing}
                    onSuccess={handleSuccess}
                />
            </div>
        </AppLayout>
    );
}