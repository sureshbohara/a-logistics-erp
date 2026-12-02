import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Clock, AlertCircle } from 'lucide-react';
import { formatDate } from '@/utils/date';

const STATUS_OPTIONS = [
    { value: 'present', label: 'Present' },
    { value: 'absent', label: 'Absent' },
    { value: 'leave', label: 'Leave' },
    { value: 'holiday', label: 'Holiday' },
    { value: 'half_day', label: 'Half Day' },
    { value: 'late', label: 'Late' },
    { value: 'remote', label: 'Remote' },
];

const emptyForm = {
    employee_id: '',
    attendance_date: new Date().toISOString().slice(0, 10),
    check_in_at: '',
    check_out_at: '',
    status: 'present',
    remarks: '',
};

const toLocalInput = (val) => {
    if (!val) return '';
    const iso = val instanceof Date ? val.toISOString() : val;
    return iso.length >= 16 ? iso.slice(0, 16) : iso;
};

export default function AttendanceFormModal({
    isOpen, onClose, editing, onSuccess, employees = [], todayShift = null,
}) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        if (editing) {
            setFormData({
                employee_id: editing.employee_id ?? '',
                attendance_date: formatDate(editing.attendance_date),
                check_in_at: toLocalInput(editing.check_in_at),
                check_out_at: toLocalInput(editing.check_out_at),
                status: editing.status ?? 'present',
                remarks: editing.remarks ?? '',
            });
        } else {
            setFormData({ ...emptyForm });
        }
        setErrors({});
        setProcessing(false);
    }, [editing, isOpen]);


    const workedHours = (() => {
        if (!formData.check_in_at || !formData.check_out_at) return null;
        const diff = (new Date(formData.check_out_at) - new Date(formData.check_in_at)) / 3600000;
        return diff > 0 ? Number(diff.toFixed(2)) : null;
    })();

    const overtimePreview = (() => {
        if (workedHours === null || !todayShift?.is_working_day) return null;
        if (!todayShift.start_time || !todayShift.end_time) return null;

        const [sh, sm] = todayShift.start_time.split(':').map(Number);
        const [eh, em] = todayShift.end_time.split(':').map(Number);
        const standard = (eh * 60 + em - sh * 60 - sm) / 60;

        return workedHours > standard ? Number((workedHours - standard).toFixed(2)) : 0;
    })();

    const submit = (e) => {
        e.preventDefault();
        setProcessing(true);

        const method = isEdit ? 'put' : 'post';
        const url = isEdit
            ? route('hr.attendances.update', { attendance: editing.id })
            : route('hr.attendances.store');

         const payload = {
            employee_id:     formData.employee_id,
            attendance_date: formData.attendance_date,
            check_in_at:     formData.check_in_at ? formData.check_in_at : null,
            check_out_at:    formData.check_out_at ? formData.check_out_at : null,
            status:          formData.status,
            remarks:         formData.remarks || null,
        };

        router[method](url, payload, {
            preserveScroll: true,
            onSuccess: () => { setProcessing(false); onSuccess(); },
            onError: (err) => { setErrors(err); setProcessing(false); },
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}
            title={isEdit ? 'Edit Attendance' : 'Mark Attendance'} size="lg">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Clock className="w-5 h-5 text-emerald-600 shrink-0" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">
                        Record attendance manually. One record per employee per day.
                    </p>
                </div>

              
                {todayShift && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 px-1 flex items-center gap-2">
                        <span className="font-medium">Today's shift:</span>
                        {todayShift.is_working_day
                            ? <>
                                <span className="font-mono">
                                    {todayShift.start_time?.slice(0, 5)} – {todayShift.end_time?.slice(0, 5)}
                                </span>
                                {todayShift.is_half_day && (
                                    <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs">
                                        Half Day
                                    </span>
                                )}
                            </>
                            : <span className="text-red-600 dark:text-red-400">Non-working day</span>}
                    </div>
                )}

                <FormInput label="Employee" name="employee_id" type="select" required
                    value={formData.employee_id}
                    onChange={(v) => setFormData({ ...formData, employee_id: v })}
                    error={errors.employee_id}
                    placeholder="Select employee"
                    options={employees.map((e) => ({
                        value: e.id,
                        label: `${e.first_name} ${e.last_name} (${e.employee_code})`,
                    }))} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Attendance Date" name="attendance_date" type="date" required
                        value={formData.attendance_date}
                        onChange={(v) => setFormData({ ...formData, attendance_date: v })}
                        error={errors.attendance_date} />

                    <FormInput label="Status" name="status" type="select" required
                        value={formData.status}
                        onChange={(v) => setFormData({ ...formData, status: v })}
                        error={errors.status} options={STATUS_OPTIONS} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Check-In (optional)" name="check_in_at" type="datetime-local"
                        value={formData.check_in_at}
                        onChange={(v) => setFormData({ ...formData, check_in_at: v })}
                        error={errors.check_in_at} />

                    <FormInput label="Check-Out (optional)" name="check_out_at" type="datetime-local"
                        value={formData.check_out_at}
                        onChange={(v) => setFormData({ ...formData, check_out_at: v })}
                        error={errors.check_out_at} />
                </div>

                
                {workedHours !== null && (
                    <div className="flex flex-wrap items-center gap-3 px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-sm">
                        <span className="text-blue-700 dark:text-blue-300">Worked:</span>
                        <strong className="text-blue-900 dark:text-blue-100 font-mono">{workedHours.toFixed(2)} h</strong>
                        {overtimePreview !== null && overtimePreview > 0 && (
                            <>
                                <span className="text-gray-400">•</span>
                                <span className="text-blue-700 dark:text-blue-300">Overtime:</span>
                                <strong className="text-blue-900 dark:text-blue-100 font-mono">+{overtimePreview.toFixed(2)} h</strong>
                            </>
                        )}
                    </div>
                )}


                {workedHours !== null && todayShift?.is_working_day && (() => {
                    if (!todayShift.start_time || !todayShift.end_time) return null;
                    const [sh, sm] = todayShift.start_time.split(':').map(Number);
                    const [eh, em] = todayShift.end_time.split(':').map(Number);
                    const standard = (eh * 60 + em - sh * 60 - sm) / 60;
                    if (workedHours < standard / 2) {
                        return (
                            <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm">
                                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                <span className="text-amber-700 dark:text-amber-300">
                                    Worked hours are below half of today's shift. Server will set status to <strong>half_day</strong>.
                                </span>
                            </div>
                        );
                    }
                    return null;
                })()}

                <FormInput label="Remarks" name="remarks" type="textarea" rows={2}
                    value={formData.remarks}
                    onChange={(v) => setFormData({ ...formData, remarks: v })}
                    error={errors.remarks}
                    placeholder="e.g., Late by 15 minutes, approved by manager" />

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary" disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Saving...' : isEdit ? 'Update' : 'Save'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}