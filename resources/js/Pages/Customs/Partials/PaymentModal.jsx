import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, FileText, X, Upload } from 'lucide-react';
import { PAYMENT_STATUS, PAYMENT_METHODS } from '@/constants/options';

const PAYMENT_TYPES = [
    { value: 'customs_duty', label: 'Customs Duty' },
    { value: 'vat', label: 'VAT' },
    { value: 'freight', label: 'Freight Charge' },
    { value: 'handling', label: 'Handling Charge' },
    { value: 'transport', label: 'Local Transport' },
    { value: 'storage', label: 'Storage / Demurrage' },
    { value: 'insurance', label: 'Insurance' },
    { value: 'other', label: 'Other' },
];

const toDate = (v) => (v ? String(v).slice(0, 10) : '');

const emptyForm = {
    payment_reference: '',
    payment_type: 'customs_duty',
    amount: '',
    currency_id: '',
    exchange_rate: 1,
    payment_date: new Date().toISOString().split('T')[0],
    payment_status: 'pending',
    payment_method: 'bank',
    bank_name: '',
    transaction_id: '',
    receipt_file: null,
    remarks: '',
};

export default function PaymentModal({ isOpen, onClose, customsCase, currencies = [], payment = null }) {
    const isEdit = !!payment;

    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);
    const [removeReceipt, setRemoveReceipt] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        if (payment) {
            setFormData({
                payment_reference: payment.payment_reference ?? '',
                payment_type: payment.payment_type ?? 'customs_duty',
                amount: payment.amount ?? '',
                currency_id: payment.currency_id ?? (currencies[0]?.id ?? currencies[0]?.value ?? ''),
                exchange_rate: payment.exchange_rate ?? 1,
                payment_date: toDate(payment.payment_date) || new Date().toISOString().split('T')[0],
                payment_status: payment.payment_status ?? 'pending',
                payment_method: payment.payment_method ?? 'bank',
                bank_name: payment.bank_name ?? '',
                transaction_id: payment.transaction_id ?? '',
                receipt_file: null,
                remarks: payment.remarks ?? '',
            });
        } else {
            setFormData({
                ...emptyForm,
                currency_id: currencies[0]?.id ?? currencies[0]?.value ?? '',
            });
        }

        setErrors({});
        setProcessing(false);
        setRemoveReceipt(false);
    }, [isOpen, payment, currencies]);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFormData(prev => ({ ...prev, receipt_file: file }));
        setErrors(prev => ({ ...prev, receipt_file: null }));
        setRemoveReceipt(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = new FormData();
        payload.append('payment_reference', formData.payment_reference || '');
        payload.append('payment_type', formData.payment_type);
        payload.append('amount', formData.amount);
        payload.append('currency_id', formData.currency_id);
        payload.append('exchange_rate', formData.exchange_rate);
        payload.append('payment_date', formData.payment_date);
        payload.append('payment_status', formData.payment_status);
        payload.append('payment_method', formData.payment_method);
        if (formData.bank_name) payload.append('bank_name', formData.bank_name);
        if (formData.transaction_id) payload.append('transaction_id', formData.transaction_id);
        if (formData.receipt_file) payload.append('receipt_file', formData.receipt_file);
        if (formData.remarks) payload.append('remarks', formData.remarks);

        // Edit mode ma purano receipt remove garnu paryo bhane
        if (isEdit && removeReceipt) {
            payload.append('remove_receipt', '1');
        }

        setProcessing(true);

        const url = isEdit
            ? route('customs.cases.payments.update', [customsCase.id, payment.id])
            : route('customs.cases.payments.store', customsCase.id);

        if (isEdit) {
            payload.append('_method', 'PUT');
        }

        router.post(url, payload, {
            forceFormData: true,
            preserveScroll: true,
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
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Payment' : 'Add Payment'} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Payment Reference"
                        name="payment_reference"
                        value={formData.payment_reference}
                        onChange={(v) => setFormData({ ...formData, payment_reference: v })}
                        error={errors.payment_reference}
                        placeholder="e.g., PAY-2026-001"
                    />
                    <FormInput
                        label="Payment Type"
                        name="payment_type"
                        type="select"
                        value={formData.payment_type}
                        onChange={(v) => setFormData({ ...formData, payment_type: v })}
                        error={errors.payment_type}
                        options={PAYMENT_TYPES}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput
                        label="Amount"
                        name="amount"
                        type="number"
                        step="0.01"
                        value={formData.amount}
                        onChange={(v) => setFormData({ ...formData, amount: v })}
                        error={errors.amount}
                        required
                        placeholder="e.g., 50000.00"
                    />
                    <FormInput
                        label="Currency"
                        name="currency_id"
                        type="select"
                        value={formData.currency_id}
                        onChange={(v) => setFormData({ ...formData, currency_id: v })}
                        error={errors.currency_id}
                        options={currencies.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))}
                        required
                    />
                    <FormInput
                        label="Exchange Rate"
                        name="exchange_rate"
                        type="number"
                        step="0.000001"
                        value={formData.exchange_rate}
                        onChange={(v) => setFormData({ ...formData, exchange_rate: v })}
                        error={errors.exchange_rate}
                        placeholder="e.g., 1.00"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Payment Date"
                        name="payment_date"
                        type="date"
                        value={formData.payment_date}
                        onChange={(v) => setFormData({ ...formData, payment_date: v })}
                        error={errors.payment_date}
                        required
                    />
                    <FormInput
                        label="Payment Status"
                        name="payment_status"
                        type="select"
                        value={formData.payment_status}
                        onChange={(v) => setFormData({ ...formData, payment_status: v })}
                        error={errors.payment_status}
                        options={PAYMENT_STATUS}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Payment Method"
                        name="payment_method"
                        type="select"
                        value={formData.payment_method}
                        onChange={(v) => setFormData({ ...formData, payment_method: v })}
                        error={errors.payment_method}
                        options={PAYMENT_METHODS}
                    />
                    <FormInput
                        label="Bank Name"
                        name="bank_name"
                        value={formData.bank_name}
                        onChange={(v) => setFormData({ ...formData, bank_name: v })}
                        error={errors.bank_name}
                        placeholder="e.g., Nabil Bank Ltd."
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Receipt File (Optional)
                    </label>

                    {/* Edit mode ma existing receipt dekhau */}
                    {isEdit && payment?.receipt_file_key && !removeReceipt && !formData.receipt_file && (
                        <div className="mb-2 flex items-center justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                            <div className="flex items-center gap-2">
                                <FileText className="w-5 h-5 text-emerald-600" />
                                <div>
                                    <p className="text-xs font-medium text-gray-900 dark:text-white">Existing receipt attached</p>
                                    <a
                                        href={`/storage/${payment.receipt_file_key}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-blue-600 hover:underline"
                                    >
                                        View current receipt
                                    </a>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setRemoveReceipt(true)}
                                className="text-xs text-red-600 hover:underline"
                            >
                                Remove
                            </button>
                        </div>
                    )}

                    <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-3 text-center hover:border-blue-400 transition-colors bg-gray-50 dark:bg-slate-800/50">
                        {formData.receipt_file ? (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 min-w-0">
                                    <FileText className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                                    <div className="text-left min-w-0">
                                        <p className="text-xs font-medium truncate text-gray-900 dark:text-white">
                                            {formData.receipt_file.name}
                                        </p>
                                        <p className="text-[10px] text-gray-500">
                                            {(formData.receipt_file.size / 1024).toFixed(1)} KB
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, receipt_file: null }))}
                                    className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded flex-shrink-0"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <label className="cursor-pointer block py-1">
                                <Upload className="w-6 h-6 mx-auto mb-1 text-gray-400" />
                                <p className="text-xs text-gray-600 dark:text-gray-300">
                                    {isEdit ? 'Click to replace receipt' : 'Click to upload receipt'}
                                </p>
                                <p className="text-[10px] text-gray-400 mt-0.5">PDF, JPG, PNG (Max 5MB)</p>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={handleFileChange}
                                />
                            </label>
                        )}
                    </div>
                    {errors.receipt_file && <p className="text-xs text-red-500 mt-1">{errors.receipt_file}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Transaction ID"
                        name="transaction_id"
                        value={formData.transaction_id}
                        onChange={(v) => setFormData({ ...formData, transaction_id: v })}
                        error={errors.transaction_id}
                        placeholder="e.g., TXN123456789"
                    />
                    <FormInput
                        label="Remarks"
                        name="remarks"
                        type="text"
                        value={formData.remarks}
                        onChange={(v) => setFormData({ ...formData, remarks: v })}
                        error={errors.remarks}
                        placeholder="e.g., Payment for customs clearance charges..."
                    />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary" disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Saving...' : (isEdit ? 'Update Payment' : 'Add Payment')}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}