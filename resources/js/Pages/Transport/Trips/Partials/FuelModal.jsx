import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, FileText, X, Upload } from 'lucide-react';

const FUEL_TYPES = [
    { value: 'diesel', label: 'Diesel' },
    { value: 'petrol', label: 'Petrol' },
    { value: 'cng', label: 'CNG' },
    { value: 'electric', label: 'Electric Charging' },
    { value: 'other', label: 'Other' },
];

export default function FuelModal({ isOpen, onClose, trip, currencies = [] }) {
    const [formData, setFormData] = useState({
        fuel_type: 'diesel',
        quantity_liters: '',
        price_per_liter: '',
        total_amount: '',
        currency_id: currencies[0]?.id ?? '',
        odometer_reading: '',
        fuel_date: new Date().toISOString().split('T')[0],
        fuel_station: '',
        receipt_number: '',
        receipt_file: null,
        remarks: '',
    });
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData({
                fuel_type: 'diesel',
                quantity_liters: '',
                price_per_liter: '',
                total_amount: '',
                currency_id: currencies[0]?.id ?? '',
                odometer_reading: trip.ending_odometer || trip.starting_odometer || '',
                fuel_date: new Date().toISOString().split('T')[0],
                fuel_station: '',
                receipt_number: '',
                receipt_file: null,
                remarks: '',
            });
            setErrors({});
            setProcessing(false);
        }
    }, [isOpen, currencies, trip]);

    const handleCalcChange = (field, value) => {
        const qty = field === 'quantity_liters' ? parseFloat(value) || 0 : parseFloat(formData.quantity_liters) || 0;
        const price = field === 'price_per_liter' ? parseFloat(value) || 0 : parseFloat(formData.price_per_liter) || 0;
        
        setFormData(prev => ({
            ...prev,
            [field]: value,
            total_amount: (qty * price).toFixed(2)
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFormData(prev => ({ ...prev, receipt_file: file }));
        setErrors(prev => ({ ...prev, receipt_file: null }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = new FormData();
        payload.append('fuel_type', formData.fuel_type);
        payload.append('quantity_liters', formData.quantity_liters);
        payload.append('price_per_liter', formData.price_per_liter);
        payload.append('total_amount', formData.total_amount);
        payload.append('currency_id', formData.currency_id);
        payload.append('odometer_reading', formData.odometer_reading);
        payload.append('fuel_date', formData.fuel_date);
        if (formData.fuel_station) payload.append('fuel_station', formData.fuel_station);
        if (formData.receipt_number) payload.append('receipt_number', formData.receipt_number);
        if (formData.receipt_file) payload.append('receipt_file', formData.receipt_file);
        if (formData.remarks) payload.append('remarks', formData.remarks);

        setProcessing(true);
        router.post(route('transport.trips.fuel-records.store', trip.id), payload, {
            forceFormData: true,
            preserveScroll: true,
            
   
            only: ['trip'],
            preserveState: false,
            
            onSuccess: () => {
                setProcessing(false);
                onClose();
            },
            onError: (err) => {
                setErrors(err);
                setProcessing(false);
            },
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Fuel Record" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Fuel Type" name="fuel_type" type="select" value={formData.fuel_type} onChange={(v) => setFormData({ ...formData, fuel_type: v })} error={errors.fuel_type} options={FUEL_TYPES} required />
                    <FormInput label="Fuel Date" name="fuel_date" type="date" value={formData.fuel_date} onChange={(v) => setFormData({ ...formData, fuel_date: v })} error={errors.fuel_date} required />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Quantity (Liters)" name="quantity_liters" type="number" step="0.01" value={formData.quantity_liters} onChange={(v) => handleCalcChange('quantity_liters', v)} error={errors.quantity_liters} required placeholder="e.g., 100" />
                    <FormInput label="Price per Liter" name="price_per_liter" type="number" step="0.01" value={formData.price_per_liter} onChange={(v) => handleCalcChange('price_per_liter', v)} error={errors.price_per_liter} required placeholder="e.g., 150.50" />
                    <FormInput label="Total Amount" name="total_amount" type="number" step="0.01" value={formData.total_amount} onChange={(v) => setFormData({ ...formData, total_amount: v })} error={errors.total_amount} required readOnly className="bg-gray-50 dark:bg-slate-800" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Currency" name="currency_id" type="select" value={formData.currency_id} onChange={(v) => setFormData({ ...formData, currency_id: v })} error={errors.currency_id} options={currencies.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))} required />
                    <FormInput label="Odometer Reading (km)" name="odometer_reading" type="number" step="0.1" value={formData.odometer_reading} onChange={(v) => setFormData({ ...formData, odometer_reading: v })} error={errors.odometer_reading} required placeholder="e.g., 45000.5" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Fuel Station" name="fuel_station" value={formData.fuel_station} onChange={(v) => setFormData({ ...formData, fuel_station: v })} error={errors.fuel_station} placeholder="e.g., Nepal Oil Corporation" />
                    <FormInput label="Receipt Number" name="receipt_number" value={formData.receipt_number} onChange={(v) => setFormData({ ...formData, receipt_number: v })} error={errors.receipt_number} placeholder="e.g., REC-98765" />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Receipt File (Optional)</label>
                    <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-3 text-center hover:border-blue-400 transition-colors bg-gray-50 dark:bg-slate-800/50">
                        {formData.receipt_file ? (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 min-w-0">
                                    <FileText className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                                    <div className="text-left min-w-0">
                                        <p className="text-xs font-medium truncate text-gray-900 dark:text-white">{formData.receipt_file.name}</p>
                                        <p className="text-[10px] text-gray-500">{(formData.receipt_file.size / 1024).toFixed(1)} KB</p>
                                    </div>
                                </div>
                                <button type="button" onClick={() => setFormData(prev => ({ ...prev, receipt_file: null }))} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded flex-shrink-0">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <label className="cursor-pointer block py-1">
                                <Upload className="w-6 h-6 mx-auto mb-1 text-gray-400" />
                                <p className="text-xs text-gray-600 dark:text-gray-300">Click to upload receipt</p>
                                <p className="text-[10px] text-gray-400 mt-0.5">PDF, JPG, PNG (Max 5MB)</p>
                                <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} />
                            </label>
                        )}
                    </div>
                    {errors.receipt_file && <p className="text-xs text-red-500 mt-1">{errors.receipt_file}</p>}
                </div>

                <FormInput label="Remarks" name="remarks" type="text"  value={formData.remarks} onChange={(v) => setFormData({ ...formData, remarks: v })} error={errors.remarks} />

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary" disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Saving...' : 'Add Fuel Record'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}