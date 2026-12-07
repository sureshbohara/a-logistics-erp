import { useEffect, useState, useMemo } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, MapPin, Navigation, Search } from 'lucide-react';
import { TRACKING_EVENT_TYPES, TRACKING_STATUSES, TRACKING_SOURCES } from '@/constants/options';

const DEFAULT_EVENT_TYPE = TRACKING_EVENT_TYPES?.[0]?.value ?? 'booking_confirmed';

const emptyForm = {
    tracking_number: '',
    event_type: DEFAULT_EVENT_TYPE,   
    status: 'pending',
    location: '',
    country: '',
    latitude: '',
    longitude: '',
    description: '',
    event_date: new Date().toISOString().slice(0, 16),
    source: 'manual',
};

export default function TrackingModal({ isOpen, onClose, shipment, locations = [], countries = [] }) {
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [locSearch, setLocSearch] = useState('');
    const [showLocDropdown, setShowLocDropdown] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData({
                ...emptyForm,
                tracking_number: shipment.shipment_number || '',
                event_date: new Date().toISOString().slice(0, 16),
            });
            setErrors({});
            setLocSearch('');
            setShowLocDropdown(false);
        }
    }, [isOpen, shipment]);

    const getAutoStatus = (eventType) => {
        const map = {
            'booking_confirmed': 'pending', 'picked_up': 'in_transit', 'arrived_origin': 'at_hub',
            'departed_origin': 'in_transit', 'in_transit': 'in_transit', 'arrived_transit': 'at_hub',
            'departed_transit': 'in_transit', 'arrived_destination': 'at_hub', 'customs_clearance': 'customs',
            'customs_hold': 'customs', 'out_for_delivery': 'in_transit', 'delivered': 'delivered',
            'exception': 'exception', 'returned': 'cancelled',
        };
        return map[eventType] || null;
    };

    const handleEventTypeChange = (v) => {
        const suggestedStatus = getAutoStatus(v);
        setFormData(prev => ({
            ...prev,
            event_type: v,
            status: suggestedStatus || prev.status,
        }));
    };

    const filteredLocations = useMemo(() => {
        if (!locSearch.trim()) return locations.slice(0, 10);
        const searchLower = locSearch.toLowerCase();
        return locations.filter(l =>
            (l.label ?? '').toLowerCase().includes(searchLower) ||
            (l.value ?? '').toLowerCase().includes(searchLower)
        ).slice(0, 10);
    }, [locSearch, locations]);

    const handleLocationSelect = (loc) => {
        setFormData(prev => ({
            ...prev,
            location: loc.location_name ?? loc.label ?? '',
            country: loc.country_name ?? '',
            latitude: loc.latitude ?? prev.latitude,
            longitude: loc.longitude ?? prev.longitude,
        }));
        setLocSearch(loc.label);
        setShowLocDropdown(false);
    };

    const handleGetCurrentLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setFormData(prev => ({
                    ...prev,
                    latitude: position.coords.latitude.toFixed(7),
                    longitude: position.coords.longitude.toFixed(7),
                }));
            },
            (error) => {
                alert('Unable to retrieve location: ' + error.message);
            }
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('shipment.trackings.store', shipment.id), formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    // ✅ Country options — country_name as value (text, not UUID)
    const countryOptions = useMemo(() => {
        return [
            { value: '', label: '— Select Country —' },
            ...countries.map(c => ({
                value: c.country_name ?? c.value ?? c.label ?? '',
                label: c.country_name ?? c.label ?? c.value ?? '',
            })),
        ];
    }, [countries]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Tracking Event" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Tracking Number" name="tracking_number" value={formData.tracking_number}
                        onChange={(v) => setFormData({ ...formData, tracking_number: v })}
                        error={errors.tracking_number} placeholder="e.g., SHP-2026-001"
                    />
                    <FormInput
                        label="Event Type" name="event_type" type="select" value={formData.event_type}
                        onChange={handleEventTypeChange} error={errors.event_type}
                        options={TRACKING_EVENT_TYPES} required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Status" name="status" type="select" value={formData.status}
                        onChange={(v) => setFormData({ ...formData, status: v })}
                        error={errors.status} options={TRACKING_STATUSES} required
                    />
                    <FormInput
                        label="Event Date & Time" name="event_date" type="datetime-local" value={formData.event_date}
                        onChange={(v) => setFormData({ ...formData, event_date: v })}
                        error={errors.event_date} required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Location search */}
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text" value={locSearch}
                                onChange={(e) => {
                                    setLocSearch(e.target.value);
                                    setShowLocDropdown(true);
                                    if (!e.target.value.trim()) {
                                        setFormData(prev => ({ ...prev, location: '', country: '' }));
                                    }
                                }}
                                onFocus={() => setShowLocDropdown(true)}
                                onBlur={() => setTimeout(() => setShowLocDropdown(false), 200)}
                                placeholder="Search location (e.g., KTM, Dubai)"
                                className="inputClass pl-10"
                            />
                        </div>
                        {showLocDropdown && filteredLocations.length > 0 && (
                            <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {filteredLocations.map((loc) => (
                                    <button key={loc.value} type="button" onClick={() => handleLocationSelect(loc)}
                                        className="w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-slate-700 border-b border-gray-100 dark:border-slate-700 last:border-0">
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{loc.label}</p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                 
                    <FormInput
                        label="Country"
                        name="country"
                        type="select"
                        value={formData.country}
                        onChange={(v) => setFormData({ ...formData, country: v })}
                        error={errors.country}
                        options={countryOptions}
                        placeholder="Select country"
                    />
                </div>

                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Navigation className="w-4 h-4 text-blue-600" />
                            <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">GPS Coordinates (Optional)</p>
                        </div>
                        <button type="button" onClick={handleGetCurrentLocation} className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> Use Current Location
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <FormInput label="Latitude" name="latitude" type="number" step="0.0000001" value={formData.latitude} onChange={(v) => setFormData({ ...formData, latitude: v })} error={errors.latitude} placeholder="e.g., 27.6943628" />
                        <FormInput label="Longitude" name="longitude" type="number" step="0.0000001" value={formData.longitude} onChange={(v) => setFormData({ ...formData, longitude: v })} error={errors.longitude} placeholder="e.g., 85.3573134" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Description" name="description" type="text" value={formData.description} onChange={(v) => setFormData({ ...formData, description: v })} error={errors.description} placeholder="e.g., Shipment cleared customs..." />
                    <FormInput label="Source" name="source" type="select" value={formData.source} onChange={(v) => setFormData({ ...formData, source: v })} error={errors.source} options={TRACKING_SOURCES} />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> Add Event</Button>
                </div>
            </form>
        </Modal>
    );
}