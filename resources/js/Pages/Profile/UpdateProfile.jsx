import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { User, Camera, Save, X, AlertCircle, Loader2 } from 'lucide-react';
import { GENDER_OPTIONS } from '@/constants/options';
import { useImageUpload } from '@/Hooks/useImageUpload';

export default function UpdateProfile({ user }) {
    const { fileInputRef, previewImage, handleImageChange, removeImage } = useImageUpload(user?.profile_image);

    const { data, setData, post, transform, processing, errors } = useForm({
        first_name: user?.first_name ?? '', last_name: user?.last_name ?? '',
        username: user?.username ?? '', email: user?.email ?? '',
        phone: user?.phone ?? '', gender: user?.gender ?? '',
        date_of_birth: user?.date_of_birth ? String(user.date_of_birth).substring(0, 10) : '',
        address: user?.address ?? '', image: null,
    });

    const submit = (e) => {
        e.preventDefault();
        transform((formData) => ({ ...formData, _method: 'put' }));
        post(route('profile.update'), { forceFormData: true, preserveScroll: true });
    };

    const handleImage = (e) => {
        const file = e.target.files?.[0];
        if (file) { setData('image', file); handleImageChange(e); }
    };

    const handleRemoveImage = () => {
        setData('image', null); removeImage();
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <AppLayout title="Update Profile">
            <Head title="Update Profile - ERP SaaS" />
            <div className="space-y-4">
                <Breadcrumb title="Profile" subTitle="Update Profile" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard') }, { label: 'Update Profile', href: route('profile.edit') }]} />

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                
                        <div className="lg:col-span-2 card p-6">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 pb-3 border-b border-gray-200 dark:border-slate-700 flex items-center gap-3">
                                <User className="w-5 h-5 text-emerald-600" /> Personal Information
                            </h2>

                            <div className="space-y-5">
                            
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="labelClass">First Name <span className="text-red-500">*</span></label>
                                        <input type="text" name="first_name" value={data.first_name} onChange={e => setData('first_name', e.target.value)} className="inputClass" placeholder="Enter first name" required />
                                        {errors.first_name && <p className="errorClass">{errors.first_name}</p>}
                                    </div>
                                    <div>
                                        <label className="labelClass">Last Name <span className="text-red-500">*</span></label>
                                        <input type="text" name="last_name" value={data.last_name} onChange={e => setData('last_name', e.target.value)} className="inputClass" placeholder="Enter last name" required />
                                        {errors.last_name && <p className="errorClass">{errors.last_name}</p>}
                                    </div>
                                </div>

                               
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="labelClass">Username <span className="text-red-500">*</span></label>
                                        <input type="text" name="username" value={data.username} onChange={e => setData('username', e.target.value)} className="inputClass" placeholder="Enter username" required />
                                        {errors.username && <p className="errorClass">{errors.username}</p>}
                                    </div>
                                    <div>
                                        <label className="labelClass">Email Address <span className="text-red-500">*</span></label>
                                        <input type="email" name="email" value={data.email} onChange={e => setData('email', e.target.value)} className="inputClass" placeholder="Enter email address" required />
                                        {errors.email && <p className="errorClass">{errors.email}</p>}
                                    </div>
                                </div>

                              
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="labelClass">Mobile Number</label>
                                        <input type="text" name="phone" value={data.phone} onChange={e => setData('phone', e.target.value)} className="inputClass" placeholder="Enter mobile number" required/>
                                        {errors.phone && <p className="errorClass">{errors.phone}</p>}
                                    </div>
                                    <div>
                                        <label className="labelClass">Gender</label>
                                        <select name="gender" value={data.gender} onChange={e => setData('gender', e.target.value)} className="inputClass" required>
                                            <option value="">Select Gender</option>
                                            {GENDER_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                        </select>
                                        {errors.gender && <p className="errorClass">{errors.gender}</p>}
                                    </div>
                                </div>

                        
                                    <div>
                                        <label className="labelClass">Date of Birth</label>
                                        <input type="date" name="date_of_birth" value={data.date_of_birth} onChange={e => setData('date_of_birth', e.target.value)} className="inputClass" />
                                        {errors.date_of_birth && <p className="errorClass">{errors.date_of_birth}</p>}
                                    </div>
                                    <div>
                                        <label className="labelClass">Address</label>
                                        <textarea name="address" rows={3} value={data.address} onChange={e => setData('address', e.target.value)} className="inputClass" placeholder="Enter your current address" />
                                        {errors.address && <p className="errorClass">{errors.address}</p>}
                                    </div>
                              
                            </div>
                        </div>

                        
                        <div className="card p-6 h-fit lg:sticky lg:top-24">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 pb-3 border-b border-gray-200 dark:border-slate-700 flex items-center gap-3">
                                <Camera className="w-5 h-5 text-emerald-600" /> Profile Image
                            </h2>

                            <div className="space-y-5">
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-slate-700 hover:bg-gray-100 dark:hover:bg-slate-600 border border-gray-200 dark:border-slate-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 flex items-center justify-center gap-2">
                                    <Camera className="w-4 h-4" /> Choose File
                                </button>
                                <input ref={fileInputRef} type="file" name="image" accept="image/png,image/jpeg,image/webp" onChange={handleImage} className="hidden" />
                                <p className="text-xs text-gray-500 text-center">PNG, JPG or WEBP. Maximum 2MB.</p>

                                {previewImage ? (
                                    <div className="relative group">
                                        <img src={previewImage} alt="Profile Preview" className="w-full h-48 object-cover rounded-lg border-2 border-emerald-200" />
                                        <button type="button" onClick={handleRemoveImage} className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" title="Remove image">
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

                                {errors.image && <p className="errorClass"><AlertCircle className="w-3 h-3" /> {errors.image}</p>}

                                <Button type="submit" isLoading={processing} disabled={processing} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 mt-4">
                                    {processing ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving Changes...</> : <><Save className="w-5 h-5 mr-2" /> Save Changes</>}
                                </Button>
                            </div>
                        </div>

                    </div>
                </form>
            </div>
        </AppLayout>
    );
}