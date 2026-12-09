import { Package, ShieldCheck, BarChart3, Globe } from 'lucide-react';

export default function AuthLayout({ children, title, subtitle }) {
    return (
        <div className="min-h-screen flex bg-white dark:bg-slate-950">
     
            <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 overflow-hidden">
              
                <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
                    <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-500 rounded-full blur-[100px]"></div>
                    <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-600 rounded-full blur-[100px]"></div>
                </div>

                <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
              
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-emerald-500/20 rounded-xl border border-emerald-500/30 backdrop-blur-sm">
                            <Package className="w-8 h-8 text-emerald-400" />
                        </div>
                        <span className="text-2xl font-bold tracking-tight">
                            Logiify <span className="text-emerald-400">ERP</span>
                        </span>
                    </div>

               
                    <div className="space-y-6 max-w-md">
                        <h1 className="text-4xl font-bold leading-tight">
                            Manage your entire business from one place.
                        </h1>
                        <p className="text-slate-400 text-lg leading-relaxed">
                            Streamline operations, track finances, and empower your team with our comprehensive enterprise resource planning solution.
                        </p>
                        
                 
                        <div className="grid grid-cols-2 gap-4 pt-4">
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                <BarChart3 className="w-5 h-5 text-emerald-400" />
                                <span className="text-sm font-medium">Real-time Analytics</span>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                                <span className="text-sm font-medium">Enterprise Security</span>
                            </div>
                        </div>
                    </div>

             
                    <div className="text-sm text-slate-500 flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        <span>© 2026 Logiify ERP Systems. All rights reserved.</span>
                    </div>
                </div>
            </div>

         
            <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-12 bg-gray-50 dark:bg-slate-950">
                <div className="w-full max-w-md space-y-8">
                    
               
                    <div className="lg:hidden flex items-center gap-3 mb-4 justify-center">
                        <div className="p-2 bg-emerald-600 rounded-lg">
                            <Package className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-gray-900 dark:text-white">
                            Logiify <span className="text-emerald-600">ERP</span>
                        </span>
                    </div>

            
                    <div className="text-center lg:text-left space-y-2">
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            {title || 'Welcome back'}
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            {subtitle || 'Please enter your credentials to access your workspace.'}
                        </p>
                    </div>

             
                    {children}
                </div>
            </div>
        </div>
    );
}