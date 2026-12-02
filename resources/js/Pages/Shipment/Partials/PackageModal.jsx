import { useEffect, useState, useMemo } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Calculator, Search } from 'lucide-react';
import { PACKAGE_TYPES } from '@/constants/options';

const emptyForm = {
    container_id: '',
    package_type: 'carton',
    quantity: 1,
    package_mark: '',
    length: '',
    width: '',
    height: '',
    weight: '',
    volume_cbm: '',
    description: '',
    hs_code: '',
};

export default function PackageModal({ isOpen, onClose, shipment, hsCodes = [] }) {
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [hsSearch, setHsSearch] = useState('');
    const [showHsDropdown, setShowHsDropdown] = useState(false);

    const containers = shipment.containers ?? [];

    useEffect(() => {
        if (isOpen) {
            setFormData(emptyForm);
            setErrors({});
            setHsSearch('');
            setShowHsDropdown(false);
        }
    }, [isOpen]);


    useEffect(() => {
        const l = parseFloat(formData.length) || 0;
        const w = parseFloat(formData.width) || 0;
        const h = parseFloat(formData.height) || 0;
        
        if (l > 0 && w > 0 && h > 0) {
            const volume = (l * w * h) / 1000000;
            setFormData(prev => ({
                ...prev,
                volume_cbm: volume.toFixed(3),
            }));
        }
    }, [formData.length, formData.width, formData.height]);


    const filteredHsCodes = useMemo(() => {
        if (!hsSearch.trim()) return hsCodes.slice(0, 10);
        
        const searchLower = hsSearch.toLowerCase();
        return hsCodes.filter(h => 
            h.code.toLowerCase().includes(searchLower) ||
            h.description.toLowerCase().includes(searchLower)
        ).slice(0, 10);
    }, [hsSearch, hsCodes]);

  
    const handleHsCodeSelect = (hsCode) => {
        setFormData(prev => ({
            ...prev,
            hs_code: hsCode.code,
            description: prev.description || hsCode.description, 
        }));
        setHsSearch(hsCode.code);
        setShowHsDropdown(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('shipment.packages.store', shipment.id), formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Package" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Container (optional)"
                        name="container_id"
                        type="select"
                        value={formData.container_id}
                        onChange={(v) => setFormData({ ...formData, container_id: v })}
                        error={errors.container_id}
                        options={[
                            { value: '', label: '— No Container —' },
                            ...containers.map(c => ({ 
                                value: c.id, 
                                label: `${c.container_number} (${c.container_type})` 
                            }))
                        ]}
                    />
                    <FormInput
                        label="Package Type"
                        name="package_type"
                        type="select"
                        value={formData.package_type}
                        onChange={(v) => setFormData({ ...formData, package_type: v })}
                        error={errors.package_type}
                        options={PACKAGE_TYPES}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Quantity"
                        name="quantity"
                        type="number"
                        value={formData.quantity}
                        onChange={(v) => setFormData({ ...formData, quantity: v })}
                        error={errors.quantity}
                        required
                        placeholder="e.g., 10"
                    />
                    <FormInput
                        label="Package Mark"
                        name="package_mark"
                        value={formData.package_mark}
                        onChange={(v) => setFormData({ ...formData, package_mark: v })}
                        error={errors.package_mark}
                        placeholder="e.g., PKG-001 or ABC/123"
                    />
                </div>

           
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-2 mb-2">
                        <Calculator className="w-4 h-4 text-blue-600" />
                        <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                            Dimensions (cm) - Volume auto-calculated
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <FormInput
                            label="Length"
                            name="length"
                            type="number"
                            step="0.01"
                            value={formData.length}
                            onChange={(v) => setFormData({ ...formData, length: v })}
                            error={errors.length}
                            placeholder="e.g., 60"
                        />
                        <FormInput
                            label="Width"
                            name="width"
                            type="number"
                            step="0.01"
                            value={formData.width}
                            onChange={(v) => setFormData({ ...formData, width: v })}
                            error={errors.width}
                            placeholder="e.g., 40"
                        />
                        <FormInput
                            label="Height"
                            name="height"
                            type="number"
                            step="0.01"
                            value={formData.height}
                            onChange={(v) => setFormData({ ...formData, height: v })}
                            error={errors.height}
                            placeholder="e.g., 50"
                        />
                    </div>
                    {formData.volume_cbm && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 font-semibold">
                            ✓ Calculated Volume: {formData.volume_cbm} CBM
                        </p>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Weight (kg)"
                        name="weight"
                        type="number"
                        step="0.001"
                        value={formData.weight}
                        onChange={(v) => setFormData({ ...formData, weight: v })}
                        error={errors.weight}
                        required
                        placeholder="e.g., 25.5"
                    />
                    <FormInput
                        label="Volume (CBM)"
                        name="volume_cbm"
                        type="number"
                        step="0.001"
                        value={formData.volume_cbm}
                        onChange={(v) => setFormData({ ...formData, volume_cbm: v })}
                        error={errors.volume_cbm}
                        placeholder="Auto-calculated or manual"
                    />
                </div>
        

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        HS Code
                    </label>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            value={hsSearch}
                            onChange={(e) => {
                                setHsSearch(e.target.value);
                                setShowHsDropdown(true);
             
                                if (!e.target.value.trim()) {
                                    setFormData({ ...formData, hs_code: '' });
                                }
                            }}
                            onFocus={() => setShowHsDropdown(true)}
                            onBlur={() => setTimeout(() => setShowHsDropdown(false), 200)}
                            placeholder="Search by code or description (e.g., 8471 or electronic)"
                            className="inputClass pl-10"
                        />
                    </div>

               
                    {showHsDropdown && filteredHsCodes.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                            {filteredHsCodes.map((hs) => (
                                <button
                                    key={hs.value}
                                    type="button"
                                    onClick={() => handleHsCodeSelect(hs)}
                                    className="w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-slate-700 border-b border-gray-100 dark:border-slate-700 last:border-0"
                                >
                                    <p className="text-sm font-mono font-semibold text-gray-900 dark:text-white">
                                        {hs.code}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                                        {hs.description}
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}

                    {showHsDropdown && filteredHsCodes.length === 0 && hsSearch.trim() && (
                        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg p-4 text-center">
                            <p className="text-sm text-gray-500">No HS codes found</p>
                        </div>
                    )}

                    {formData.hs_code && (
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                            ✓ Selected: {formData.hs_code}
                        </p>
                    )}
                </div>

                <FormInput
                    label="Description"
                    name="description"
                    type="text"
                    value={formData.description}
                    onChange={(v) => setFormData({ ...formData, description: v })}
                    error={errors.description}
                    placeholder="e.g., Electronic components"
                />
             </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> Add Package
                    </Button>
                </div>
            </form>
        </Modal>
    );
}