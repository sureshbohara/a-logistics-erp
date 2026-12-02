import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { User, Save, ArrowLeft, Loader2, FileText, Phone, Briefcase } from 'lucide-react';


import { 
    EMPLOYMENT_TYPES, 
    DRIVER_STATUS_OPTIONS, 
    BLOOD_GROUPS, 
    LICENSE_CATEGORIES 
} from '@/constants/options';

const formatDate = (date) => {
    if (!date) return '';
    return String(date).slice(0, 10);
};

export default function DriverForm({ driver, employees = [] }) {
    const isEdit = !!driver;

    const { data, setData, post, put, processing, errors } = useForm({
   
        employee_id: driver?.employee_id ?? '',
        driver_code: driver?.driver_code ?? '',
        driver_name: driver?.driver_name ?? '',
        phone: driver?.phone ?? '',
        alternate_phone: driver?.alternate_phone ?? '',
        address: driver?.address ?? '',
        blood_group: driver?.blood_group ?? '',

 
        license_number: driver?.license_number ?? '',
        license_category: driver?.license_category ?? '',
        license_issue_date: formatDate(driver?.license_issue_date),
        license_expiry: formatDate(driver?.license_expiry),

   
        emergency_contact_name: driver?.emergency_contact_name ?? '',
        emergency_contact: driver?.emergency_contact ?? '',

 
        salary: driver?.salary ?? '',
        employment_type: driver?.employment_type ?? 'full_time',

      
        status: driver?.status ?? 'active',
        remarks: driver?.remarks ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('transport.drivers.update', driver.id)
            : route('transport.drivers.store');

        method(url, data, { preserveScroll: true });
    };

    return (
        <AppLayout title={isEdit ? 'Edit Driver' : 'New Driver'}>
            <Head title={isEdit ? 'Edit Driver' : 'New Driver'} />

            <div className="space-y-3">
            
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Transport"
                        subTitle={isEdit ? 'Edit Driver' : 'New Driver'}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Drivers', href: route('transport.drivers.index') },
                        ]}
                    />
                    <Link href={route('transport.drivers.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" />
                            Back
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                   
                        <div className="lg:col-span-2 space-y-6">
                            
                       
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-gray-900 dark:text-white">
                                    <User className="w-5 h-5 text-blue-600" />
                                    Personal Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="Driver Code *" name="driver_code" value={data.driver_code} onChange={v => setData('driver_code', v.toUpperCase())} error={errors.driver_code} required placeholder="e.g., DRV-001" />
                                    <FormInput label="Employee (Optional)" name="employee_id" type="select" value={data.employee_id} onChange={v => setData('employee_id', v)} error={errors.employee_id} options={[{ value: '', label: '— None —' }, ...employees]} placeholder="Select employee" />
                                    <FormInput label="Driver Name *" name="driver_name" value={data.driver_name} onChange={v => setData('driver_name', v)} error={errors.driver_name} required placeholder="e.g., Ram Bahadur" />
                                    <FormInput label="Phone *" name="phone" value={data.phone} onChange={v => setData('phone', v)} error={errors.phone} required placeholder="e.g., +977-98XXXXXXXX" />
                                    <FormInput label="Alternate Phone" name="alternate_phone" value={data.alternate_phone} onChange={v => setData('alternate_phone', v)} error={errors.alternate_phone} placeholder="e.g., +977-98XXXXXXXX" />
                                    <FormInput label="Blood Group" name="blood_group" type="select" value={data.blood_group} onChange={v => setData('blood_group', v)} error={errors.blood_group} options={BLOOD_GROUPS} placeholder="Select blood group" />
                                </div>
                                <div className="mt-4">
                                    <FormInput label="Address" name="address" type="textarea" rows={2} value={data.address} onChange={v => setData('address', v)} error={errors.address} placeholder="Enter driver's full address..." />
                                </div>
                            </div>

                      
                            <div className="card p-6">
                                <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-gray-900 dark:text-white">
                                    <FileText className="w-5 h-5 text-blue-600" />
                                    License Details
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormInput label="License Number *" name="license_number" value={data.license_number} onChange={v => setData('license_number', v.toUpperCase())} error={errors.license_number} required placeholder="e.g., 01-02-1234567" />
                                    <FormInput label="License Category" name="license_category" type="select" value={data.license_category} onChange={v => setData('license_category', v)} error={errors.license_category} options={LICENSE_CATEGORIES} placeholder="Select license category" />
                                    <FormInput label="License Issue Date" name="license_issue_date" type="date" value={data.license_issue_date} onChange={v => setData('license_issue_date', v)} error={errors.license_issue_date} />
                                    <FormInput label="License Expiry *" name="license_expiry" type="date" value={data.license_expiry} onChange={v => setData('license_expiry', v)} error={errors.license_expiry} required />
                                </div>
                            </div>
                        </div>

                 
                        <div className="lg:col-span-1">
                            <div className="card p-6 space-y-6 lg:sticky lg:top-24">
                                
                            
                                <div>
                                  
                                    <div className="space-y-4">
                                        <FormInput label="Contact Name" name="emergency_contact_name" value={data.emergency_contact_name} onChange={v => setData('emergency_contact_name', v)} error={errors.emergency_contact_name} placeholder="Enter emergency contact name" />
                                        <FormInput label="Contact Phone" name="emergency_contact" value={data.emergency_contact} onChange={v => setData('emergency_contact', v)} error={errors.emergency_contact} placeholder="e.g., +977-98XXXXXXXX" />
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700" />

                        
                                <div>
                                   
                                    <div className="space-y-4">
                                        <FormInput label="Employment Type *" name="employment_type" type="select" value={data.employment_type} onChange={v => setData('employment_type', v)} error={errors.employment_type} options={EMPLOYMENT_TYPES} required placeholder="Select employment type" />
                                        <FormInput label="Salary" name="salary" type="number" step="0.01" value={data.salary} onChange={v => setData('salary', v)} error={errors.salary} placeholder="e.g., 25000.00" />
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700" />

                            
                                <div>
                                  
                                    <div className="space-y-4">
                                        <FormInput label="Status *" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={DRIVER_STATUS_OPTIONS} required placeholder="Select driver status" />
                                        <FormInput label="Remarks" name="remarks" type="textarea" rows={4} value={data.remarks} onChange={v => setData('remarks', v)} error={errors.remarks} placeholder="Enter additional remarks or notes..." />
                                    </div>
                                </div>

                            
                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-4 h-4 mr-2" />
                                                {isEdit ? 'Update Driver' : 'Create Driver'}
                                            </>
                                        )}
                                    </Button>
                                </div>

                            </div>
                        </div>

                    </div>
                </form>
            </div>
        </AppLayout>
    );
}