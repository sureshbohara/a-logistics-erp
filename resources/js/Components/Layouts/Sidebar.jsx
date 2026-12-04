import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, X, Building2, Sparkles } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { cn } from '../../Utils/cn.js';
import { menuItems } from '@/Utils/menuConfig';

export default function Sidebar({ isOpen, setIsOpen }) {
    const { url } = usePage();
    const [openMenus, setOpenMenus] = useState([]);

  
    useEffect(() => {
        menuItems.forEach((item) => {
            if (item.children && item.children.some((child) => isActive(child.href))) {
                if (!openMenus.includes(item.name)) {
                    setOpenMenus((prev) => [...prev, item.name]);
                }
            }
        });
    }, [url]);

    const currentPath = useMemo(() => {
        if (!url) return '/';
        return url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];
    }, [url]);

    const isActive = (href) => {
        if (!href || href === '#') return false;
        try {
            const target = route(href, {}, false).replace(/^https?:\/\/[^/]+/, '').split('?')[0];
            return currentPath === target || currentPath.startsWith(target + '/');
        } catch { return false; }
    };

    const toggleMenu = (name) => {
        setOpenMenus((prev) => 
            prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
        );
    };

    const getHref = (href) => {
        try { return href === '#' ? '#' : route(href); } catch { return '#'; }
    };

    return (
        <>
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity" 
                    onClick={() => setIsOpen(false)} 
                />
            )}
            
            <aside className={cn(
                "fixed top-0 left-0 z-50 h-screen w-72 flex-shrink-0 bg-slate-950 text-slate-300 transition-transform duration-300 ease-in-out border-r border-slate-800",
                "lg:sticky lg:top-0 lg:z-10",
                isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
            )}>
                <div className="flex items-center justify-between h-16 px-5 border-b border-slate-800 bg-slate-950">
                    <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
                            <Building2 className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-lg font-bold text-white tracking-tight">A-Logistics ERP</span>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden p-1.5 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100vh-4rem)] custom-scrollbar">
                    {menuItems.map((item) => {
                        const isParentActive = item.children?.some((child) => isActive(child.href));
                        const isOpenMenu = openMenus.includes(item.name);

                        return (
                            <div key={item.name} className="mb-1">
                                {item.children ? (
                                    <>
                                        <button 
                                            onClick={() => toggleMenu(item.name)} 
                                            className={cn(
                                                "w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group", 
                                                isParentActive 
                                                    ? "bg-slate-800/80 text-white shadow-sm" 
                                                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-100"
                                            )}
                                        >
                                            <div className="flex items-center space-x-3">
                                                <item.icon className={cn(
                                                    "w-5 h-5 transition-colors", 
                                                    isParentActive ? "text-emerald-400" : "text-slate-500 group-hover:text-slate-300"
                                                )} />
                                                <span>{item.name}</span>
                                            </div>
                                            <ChevronDown className={cn(
                                                "w-4 h-4 text-slate-500 transition-transform duration-200", 
                                                isOpenMenu && "rotate-180 text-slate-300"
                                            )} />
                                        </button>
                                        
                                        <div className={cn(
                                            "overflow-hidden transition-all duration-300 ease-in-out",
                                            isOpenMenu ? "max-h-96 opacity-100 mt-1" : "max-h-0 opacity-0 mt-0"
                                        )}>
                                            <div className="ml-4 pl-4 border-l border-slate-800 space-y-0.5">
                                                {item.children.map((child) => {
                                              
                                                    if (child.comingSoon) {
                                                        return (
                                                            <div 
                                                                key={child.name} 
                                                                className="flex items-center justify-between px-3 py-2 text-sm rounded-lg text-slate-500 cursor-not-allowed opacity-60 group"
                                                                title="This feature is coming soon!"
                                                            >
                                                                <div className="flex items-center">
                                                                    <child.icon className="w-4 h-4 mr-3 opacity-60" />
                                                                    {child.name}
                                                                </div>
                                                                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded border border-slate-700 flex items-center gap-1">
                                                                    <Sparkles className="w-3 h-3" /> Soon
                                                                </span>
                                                            </div>
                                                        );
                                                    }

                                                    const isChildActive = isActive(child.href);
                                                    return (
                                                        <Link 
                                                            key={child.name} 
                                                            href={getHref(child.href)} 
                                                            onClick={() => setIsOpen(false)} 
                                                            className={cn(
                                                                "flex items-center px-3 py-2 text-sm rounded-lg transition-all duration-200 relative", 
                                                                isChildActive 
                                                                    ? "text-emerald-400 font-medium bg-emerald-500/10" 
                                                                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                                                            )}
                                                        >
                                                            {isChildActive && (
                                                                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-emerald-500 rounded-r-full" />
                                                            )}
                                                            <child.icon className="w-4 h-4 mr-3 opacity-80" />
                                                            {child.name}
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <Link 
                                        href={getHref(item.href)} 
                                        onClick={() => setIsOpen(false)} 
                                        className={cn(
                                            "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 relative group", 
                                            isActive(item.href) 
                                                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/20" 
                                                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-100"
                                        )}
                                    >
                                        {isActive(item.href) && (
                                            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white/30 rounded-r-full" />
                                        )}
                                        <item.icon className={cn("w-5 h-5 mr-3", isActive(item.href) ? "text-white" : "text-slate-500 group-hover:text-slate-300")} />
                                        {item.name}
                                    </Link>
                                )}
                            </div>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}