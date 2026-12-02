import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Calendar, Info, AlertCircle } from 'lucide-react';
import { formatDate } from '@/utils/date';

const emptyForm = {
    employee_id: '',
    leave_type_id: '',
    from_date: '',
    to_date: '',
    reason: '',
};

const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];


function calcWorkingDays(from, to, workingHours = [], holidays = []) {
    if (!from || !to) return 0;

    const start = new Date(from + 'T00:00:00');
    const end   = new Date(to + 'T00:00:00');
    if (isNaN(start) || isNaN(end) || end < start) return 0;

    const schedule = workingHours.reduce((acc, wh) => {
        acc[wh.day_of_week] = wh;
        return acc;
    }, {});

    const holidaySet = new Set(
        holidays.map((h) => (h.holiday_date || '').split('T')[0])
    );

    let days = 0;
    const cursor = new Date(start);

    while (cursor <= end) {
        const dayName = DAY_NAMES[cursor.getDay()];
        const wh = schedule[dayName];
        const dateStr = cursor.toISOString().slice(0, 10);

        if (wh?.is_working_day && !holidaySet.has(dateStr)) {
            days += wh.is_half_day ? 0.5 : 1;
        }
        cursor.setDate(cursor.getDate() + 1);
    }

    return days;
}

export default function LeaveRequestFormModal({
    isOpen,
    onClose,
    editing,
    onSuccess,
    employees = [],
    leaveTypes = [],
    workingHours = [],
    holidays = [],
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
                leave_type_id: editing.leave_type_id ?? '',
                from_date: formatDate(editing.from_date),
                to_date: formatDate(editing.to_date),
                reason: editing.reason ?? '',
            });
        } else {
            setFormData({ ...emptyForm });
        }
        setErrors({});
        setProcessing(false);
    }, [editing, isOpen]);


    const totalDays = calcWorkingDays(
        formData.from_date,
        formData.to_date,
        workingHours,
        holidays
    );

    const calendarDays = (formData.from_date && formData.to_date)
        ? Math.max(0, Math.ceil(
            (new Date(formData.to_date) - new Date(formData.from_date)) / 86400000
          ) + 1)
        : 0;

    const excludedDays = calendarDays - totalDays;

    const submit = (e) => {
        e.preventDefault();
        setProcessing(true);

        const method = isEdit ? 'put' : 'post';
        const url = isEdit
            ? route('hr.leave-requests.update', { leave_request: editing.id })
            : route('hr.leave-requests.store');

        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => { setProcessing(false); onSuccess(); },
            onError: (err) => { setErrors(err); setProcessing(false); },
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}
            title={isEdit ? 'Edit Leave Request' : 'New Leave Request'} size="lg">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <Calendar className="w-5 h-5 text-amber-600 shrink-0" />
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                        Submit leave request. Weekends and holidays are excluded from the total.
                    </p>
                </div>

            
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Employee"
                        name="employee_id"
                        type="select"
                        required
                        value={formData.employee_id}
                        onChange={(v) => setFormData({ ...formData, employee_id: v })}
                        error={errors.employee_id}
                        placeholder="Select employee"
                        options={employees.map((e) => ({
                            value: e.id,
                            label: `${e.first_name} ${e.last_name} (${e.employee_code})`,
                        }))}
                    />

                    <FormInput
                        label="Leave Type"
                        name="leave_type_id"
                        type="select"
                        required
                        value={formData.leave_type_id}
                        onChange={(v) => setFormData({ ...formData, leave_type_id: v })}
                        error={errors.leave_type_id}
                        placeholder="Select leave type"
                        options={leaveTypes.map((lt) => ({
                            value: lt.id,
                            label: lt.leave_name,
                        }))}
                    />
                </div>

               
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="From Date"
                        name="from_date"
                        type="date"
                        required
                        value={formData.from_date}
                        onChange={(v) => setFormData({ ...formData, from_date: v })}
                        error={errors.from_date}
                    />

                    <FormInput
                        label="To Date"
                        name="to_date"
                        type="date"
                        required
                        value={formData.to_date}
                        onChange={(v) => setFormData({ ...formData, to_date: v })}
                        error={errors.to_date}
                    />
                </div>

       
                {formData.from_date && formData.to_date && (
                    <div className={`flex flex-wrap items-center gap-3 px-3 py-2 rounded-lg border text-sm ${
                        totalDays > 0
                            ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                            : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                    }`}>
                        {totalDays > 0 ? (
                            <>
                                <Info className="w-4 h-4 text-blue-600 shrink-0" />
                                <span className="text-blue-700 dark:text-blue-300">
                                    Working days:{' '}
                                    <strong className="text-blue-900 dark:text-blue-100">
                                        {totalDays} day{totalDays !== 1 ? 's' : ''}
                                    </strong>
                                </span>
                                {excludedDays > 0 && (
                                    <>
                                        <span className="text-gray-400">•</span>
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                            ({calendarDays} calendar days, {excludedDays} weekend/holiday excluded)
                                        </span>
                                    </>
                                )}
                            </>
                        ) : (
                            <>
                                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                                <span className="text-red-700 dark:text-red-300">
                                    Selected dates contain no working days
                                </span>
                            </>
                        )}
                    </div>
                )}

           
                <FormInput
                    label="Reason"
                    name="reason"
                    type="textarea"
                    rows={3}
                    required
                    value={formData.reason}
                    onChange={(v) => setFormData({ ...formData, reason: v })}
                    error={errors.reason}
                    placeholder="e.g., Family function, Medical appointment"
                />

           
                {errors.general && (
                    <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                        {errors.general}
                    </div>
                )}

          
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        disabled={processing || totalDays <= 0}
                    >
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Submitting...' : isEdit ? 'Update' : 'Submit'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}