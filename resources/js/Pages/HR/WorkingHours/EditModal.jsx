import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Clock } from 'lucide-react';
import { DAY_LABELS } from '@/constants/options';

export default function WorkingHourEditModal({ isOpen, onClose, editing, onSuccess }) {
    const [formData, setFormData] = useState({
        start_time: '', end_time: '', is_working_day: true, is_half_day: false,
    });
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen || !editing) return;

        setFormData({
            start_time: editing.start_time ? editing.start_time.slice(0, 5) : '',
            end_time:   editing.end_time   ? editing.end_time.slice(0, 5)   : '',
            is_working_day: !!editing.is_working_day,
            is_half_day:    !!editing.is_half_day,
        });
        setErrors({});
        setProcessing(false);
    }, [isOpen, editing]);

    if (!editing) return null;

    const dayLabel = DAY_LABELS[editing.day_of_week]?.label ?? editing.day_of_week;

    const submit = (e) => {
        e.preventDefault();
        setProcessing(true);

        router.put(route('hr.working-hours.update', { working_hour: editing.id }), formData, {
            preserveScroll: true,
            onSuccess: () => { setProcessing(false); onSuccess(); },
            onError: (err) => { setErrors(err); setProcessing(false); },
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}
            title={`Edit ${dayLabel}`}
            size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Clock className="w-5 h-5 text-emerald-600 shrink-0" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">
                        Configure start/end time for this day. Non-working days skip attendance tracking.
                    </p>
                </div>

                <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
                    <input type="checkbox" checked={formData.is_working_day}
                        onChange={(e) => setFormData({ ...formData, is_working_day: e.target.checked })}
                        className="w-4 h-4 rounded text-emerald-600" />
                    <div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                            This is a working day
                        </span>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Off days skip attendance and leave calculations.
                        </p>
                    </div>
                </label>

                {formData.is_working_day && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormInput label="Start Time" name="start_time" type="time" required
                                value={formData.start_time}
                                onChange={(v) => setFormData({ ...formData, start_time: v })}
                                error={errors.start_time} />
                            <FormInput label="End Time" name="end_time" type="time" required
                                value={formData.end_time}
                                onChange={(v) => setFormData({ ...formData, end_time: v })}
                                error={errors.end_time} />
                        </div>

                        <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
                            <input type="checkbox" checked={formData.is_half_day}
                                onChange={(e) => setFormData({ ...formData, is_half_day: e.target.checked })}
                                className="w-4 h-4 rounded text-amber-600" />
                            <div>
                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                    Half day
                                </span>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Counts as 0.5 working day in leave calculation.
                                </p>
                            </div>
                        </label>
                    </>
                )}

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary" disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Saving...' : 'Update'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}