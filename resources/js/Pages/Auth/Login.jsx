import { Head, useForm, Link } from '@inertiajs/react';
import { Mail, Lock } from 'lucide-react';
import { useState } from 'react';
import AuthLayout from '@/Components/Layouts/AuthLayout';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    
    const { data, setData, post, processing, errors } = useForm({
        login: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Form Data:", data); 
        post(route('login')); 
    };

    return (
        <>
            <Head title="Sign In" />
            <AuthLayout
                title="Sign in to your account"
                subtitle="Enter your username or email to continue to the dashboard."
            >
                <form onSubmit={handleSubmit} className="space-y-6 mt-8">
                    <FormInput
                        label="Username or Email"
                        name="login"
                        type="text"
                        value={data.login}
                        onChange={(value) => setData('login', value)}
                        error={errors.login}
                        icon={Mail}
                        placeholder="e.g., admin@nexus.com"
                        required
                        autoComplete="username"
                    />

                    <FormInput
                        label="Password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={data.password}
                        onChange={(value) => setData('password', value)}
                        error={errors.password}
                        icon={Lock}
                        placeholder="••••••••"
                        required
                        autoComplete="current-password"
                        showPassword={showPassword}
                        onTogglePassword={() => setShowPassword(!showPassword)}
                    />

                    <div className="flex items-center justify-between pt-1">
                        <label className="flex items-center gap-2 cursor-pointer group">
                            <input
                                type="checkbox"
                                name="remember" 
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors select-none">
                                Remember me 
                            </span>
                        </label>
                        
                        <Link 
                            href="#" 
                            className="text-sm font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
                        >
                            Forgot password?
                        </Link>
                    </div>

                    <Button
                        type="submit"
                        isLoading={processing}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 py-3 text-base font-semibold shadow-lg shadow-emerald-600/20 transition-all"
                    >
                        Sign In to Dashboard
                    </Button>

                    <div className="text-center pt-4">
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                            Demo access? Use Name: <span className="font-mono text-gray-700 dark:text-gray-300">superadmin</span> / password: <span className="font-mono text-gray-700 dark:text-gray-300">password123</span>
                        </p>
                    </div>
                </form>
            </AuthLayout>
        </>
    );
}