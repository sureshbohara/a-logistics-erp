import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { User, Briefcase, Save, ArrowLeft, Loader2, Camera, X, AlertCircle } from 'lucide-react';
import { GENDER_OPTIONS, EMPLOYMENT_TYPES } from '@/constants/options';
import { formatDate } from '@/Utils/date';
import { useImageUpload } from '@/Hooks/useImageUpload'; 

export default function EmployeeForm({ employee, branches, departments, designations, managers }) {
    const isEdit = !!employee;
    

    const { fileInputRef, previewImage, handleImageChange, removeImage } = useImageUpload(employee?.profile_image);

    const { data, setData, post, put, processing, errors } = useForm({
        first_name: employee?.first_name ?? '',
        last_name: employee?.last_name ?? '',
        employee_code: employee?.employee_code ?? '',
        email: employee?.email ?? '',
        phone: employee?.phone ?? '',
        alternate_phone: employee?.alternate_phone ?? '',
        date_of_birth: employee?.date_of_birth ? formatDate(employee.date_of_birth) : '',
        address: employee?.address ?? '',
        emergency_contact: employee?.emergency_contact ?? '',
        branch_id: employee?.branch_id ?? '',
        department_id: employee?.department_id ?? '',
        designation_id: employee?.designation_id ?? '',
        manager_id: employee?.manager_id ?? '',
        joining_date: employee?.joining_date ? formatDate(employee.joining_date) : new Date().toISOString().split('T')[0],
        
        gender: employee?.gender ?? '',
        employment_type: employee?.employment_type ?? 'full_time',
        status: employee?.status ?? 'active',
        profile_image: null,
    });

     const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('organization.employees.update', employee.id) : route('organization.employees.store');
        const hasFiles = data.profile_image instanceof File;
        method(url, data, { preserveScroll: true, forceFormData: hasFiles });
        
    };

    const handleImage = (e) => {
        const file = e.target.files?.[0];
        if (file) { 
            setData('profile_image', file); 
            handleImageChange(e); 
        }
    };

    const handleRemoveImage = () => {
        setData('profile_image', null); 
        removeImage();
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const branchOptions = branches?.map(b => ({ value: b.value || b.id, label: b.label || b.branch_name })) || [];
    const departmentOptions = departments?.map(d => ({ value: d.value || d.id, label: d.label || d.department_name })) || [];
    const designationOptions = designations?.map(d => ({ value: d.value || d.id, label: d.label || d.designation_name })) || [];
    const managerOptions = managers?.map(m => ({ value: m.value || m.id, label: m.label || `${m.first_name} ${m.last_name}` })) || [];

    return (
        <AppLayout title={isEdit ? 'Edit Employee' : 'Create Employee'}>
            <Head title={isEdit ? 'Edit Employee' : 'Create Employee'} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Organization" subTitle={isEdit ? 'Edit Employee' : 'Create Employee'} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Organization', href: route('organization.employees.index') }
                    ]} />
                    <Link href={route('organization.employees.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List
                        </Button>
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                     
                        <div className="lg:col-span-2">
                            <div className="card p-6">
                                
                           
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-3">
                                        <User className="w-5 h-5 text-emerald-600" /> Personal Information
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput label="First Name" name="first_name" value={data.first_name} onChange={v => setData('first_name', v)} error={errors.first_name} required placeholder="e.g., Ram" />
                                        <FormInput label="Last Name" name="last_name" value={data.last_name} onChange={v => setData('last_name', v)} error={errors.last_name} required placeholder="e.g., Sharma" />
                                        <FormInput label="Date of Birth" name="date_of_birth" type="date" value={data.date_of_birth} onChange={v => setData('date_of_birth', v)} error={errors.date_of_birth} />
                                        <FormInput label="Gender" name="gender" type="select" value={data.gender} onChange={v => setData('gender', v)} error={errors.gender} options={GENDER_OPTIONS} required />
                                        <FormInput label="Email" name="email" type="email" value={data.email} onChange={v => setData('email', v)} error={errors.email} required placeholder="e.g., ram@company.com" />
                                        <FormInput label="Phone" name="phone" value={data.phone} onChange={v => setData('phone', v)} error={errors.phone} required placeholder="e.g., 98XXXXXXXX" />
                                        <FormInput label="Alternate Phone" name="alternate_phone" value={data.alternate_phone} onChange={v => setData('alternate_phone', v)} error={errors.alternate_phone} placeholder="e.g., 01-XXXXXXX" />
                                        <FormInput label="Emergency Contact" name="emergency_contact" value={data.emergency_contact} onChange={v => setData('emergency_contact', v)} error={errors.emergency_contact} placeholder="e.g., 98XXXXXXXX" />
                                    </div>
                                    <div className="mt-4">
                                        <FormInput label="Address" name="address" type="textarea" rows={3} value={data.address} onChange={v => setData('address', v)} error={errors.address} placeholder="e.g., New Road, Kathmandu" />
                                    </div>
                                </div>

                         
                                <div className="relative my-8">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-gray-200 dark:border-slate-700"></div>
                                    </div>
                                    <div className="relative flex justify-center">
                                        <span className="px-3 bg-white dark:bg-slate-800 text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                            <Briefcase className="w-4 h-4" /> Job Information
                                        </span>
                                    </div>
                                </div>

                          
                                <div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormInput label="Employee Code" name="employee_code" value={data.employee_code} onChange={v => setData('employee_code', v.toUpperCase())} error={errors.employee_code} required placeholder="Auto-generated if empty" />
                                        <FormInput label="Joining Date" name="joining_date" type="date" value={data.joining_date} onChange={v => setData('joining_date', v)} error={errors.joining_date} required />
                                        <FormInput label="Branch" name="branch_id" type="select" value={data.branch_id} onChange={v => setData('branch_id', v)} error={errors.branch_id} options={branchOptions} required placeholder="Select branch" />
                                        <FormInput label="Department" name="department_id" type="select" value={data.department_id} onChange={v => setData('department_id', v)} error={errors.department_id} options={departmentOptions} required placeholder="Select department" />
                                        <FormInput label="Designation" name="designation_id" type="select" value={data.designation_id} onChange={v => setData('designation_id', v)} error={errors.designation_id} options={designationOptions} required placeholder="Select designation" />
                                        <FormInput label="Reporting Manager" name="manager_id" type="select" value={data.manager_id} onChange={v => setData('manager_id', v)} error={errors.manager_id} options={managerOptions} placeholder="Select manager (Optional)" />
                                    </div>
                                </div>

                            </div>
                        </div>

                   
                        <div className="lg:col-span-1">
                            <div className="card p-6 lg:sticky lg:top-24 space-y-6">
                                
                             
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 flex items-center gap-3">
                                        <Camera className="w-5 h-5 text-emerald-600" /> Profile Image
                                    </h2>
                                    <div className="space-y-4">
                                        <button 
                                            type="button" 
                                            onClick={() => fileInputRef.current?.click()} 
                                            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-slate-700 hover:bg-gray-100 dark:hover:bg-slate-600 border border-gray-200 dark:border-slate-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 flex items-center justify-center gap-2 transition-colors"
                                        >
                                            <Camera className="w-4 h-4" /> Choose File
                                        </button>
                                        <input 
                                            ref={fileInputRef} 
                                            type="file" 
                                            name="profile_image" 
                                            accept="image/png,image/jpeg,image/webp" 
                                            onChange={handleImage} 
                                            className="hidden" 
                                        />
                                        <p className="text-xs text-gray-500 text-center">PNG, JPG or WEBP. Maximum 2MB.</p>

                                        {previewImage ? (
                                            <div className="relative group">
                                                <img src={previewImage} alt="Profile Preview" className="w-full h-48 object-cover rounded-lg border-2 border-emerald-200 dark:border-emerald-800" />
                                                <button 
                                                    type="button" 
                                                    onClick={handleRemoveImage} 
                                                    className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" 
                                                    title="Remove image"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="w-full h-48 bg-gray-50 dark:bg-slate-900 rounded-lg border-2 border-dashed border-gray-300 dark:border-slate-600 flex items-center justify-center">
                                                <div className="text-center">
                                                    <Camera className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                                                    <p className="text-sm text-gray-500">No image uploaded</p>
                                                </div>
                                            </div>
                                        )}
                                        {errors.profile_image && (
                                            <p className="errorClass flex items-center gap-1">
                                                <AlertCircle className="w-3 h-3" /> {errors.profile_image}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700 pt-4 space-y-4">
                                    <FormInput label="Employment Type" name="employment_type" type="select" value={data.employment_type} onChange={v => setData('employment_type', v)} error={errors.employment_type} options={EMPLOYMENT_TYPES} required />
                                    <FormInput label="Status" name="status" type="select" value={data.status} onChange={v => setData('status', v)} error={errors.status} options={[
                                        { value: 'active', label: 'Active' },
                                        { value: 'inactive', label: 'Inactive' },
                                        { value: 'terminated', label: 'Terminated' }
                                    ]} required />
                                </div>

                                {/* Actions */}
                                <div className="border-t border-gray-200 dark:border-slate-700 pt-4 flex flex-col gap-3">
                                    <Button type="submit" isLoading={processing} className="w-full">
                                        {processing ? (
                                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="w-4 h-4 mr-2" /> {isEdit ? 'Update Employee' : 'Create Employee'}</>
                                        )}
                                    </Button>
                                    <Link href={route('organization.employees.index')}>
                                        <Button variant="secondary" className="w-full">Cancel</Button>
                                    </Link>
                                </div>

                       
                                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                    <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                                        <strong>Note:</strong> Employee Code will be auto-generated (e.g., EMP-A1B2C3) if left blank.
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>
                </form>
            </div>
        </AppLayout>
    );
}