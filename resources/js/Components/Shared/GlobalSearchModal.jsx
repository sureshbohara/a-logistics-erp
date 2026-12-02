import React, { useState, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { Search, X, Loader2, FileText, Users, Briefcase, User, Hash, Receipt, Building2 } from 'lucide-react';

const ICONS = {
    customer: Users,
    supplier: Building2,
    invoice: Receipt,
    job: Briefcase,
    employee: User,
    account: Hash,
    default: FileText,
};


const getCategoryColor = (category) => {
    const colors = {
        customer: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400',
        supplier: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20 dark:text-purple-400',
        invoice: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400',
        job: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400',
        employee: 'text-pink-600 bg-pink-50 dark:bg-pink-900/20 dark:text-pink-400',
        account: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 dark:text-indigo-400',
    };
    return colors[category] || 'text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400';
};

export default function GlobalSearchModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const inputRef = useRef(null);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen((prev) => !prev);
            }
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen || query.length < 2) {
            setResults({});
            return;
        }

        const timer = setTimeout(async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`/global-search?q=${encodeURIComponent(query)}`, {
                    headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                });
                if (res.ok) {
                    const data = await res.json();
                    setResults(data.data || {});
                }
            } catch (error) {
                console.error('Search failed:', error);
            } finally {
                setIsLoading(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [query, isOpen]);

    const handleSelect = (url) => {
        setIsOpen(false);
        setQuery('');
        setResults({});
        router.visit(url);
    };

    const hasResults = Object.keys(results).length > 0;

    return (
        <>
       
            <button 
                onClick={() => setIsOpen(true)}
                className="group flex items-center w-full max-w-md px-4 py-2.5 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl hover:border-emerald-500/50 hover:shadow-md transition-all duration-200"
            >
                <Search className="w-4 h-4 mr-3 text-gray-400 group-hover:text-emerald-500 transition-colors" />
                <span className="flex-1 text-left">Search jobs, invoices, customers...</span>
                <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-gray-500 bg-gray-100 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-md shadow-sm">
                    <span className="text-xs">⌘</span>K
                </kbd>
            </button>


            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 sm:px-6">
                 
                    <div 
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300" 
                        onClick={() => setIsOpen(false)} 
                    />
                    
               
                    <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-200/50 dark:border-slate-700/50 overflow-hidden flex flex-col max-h-[70vh] animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/5 dark:ring-white/10">
                        
                   
                        <div className="flex items-center px-4 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50">
                            <Search className="w-5 h-5 text-gray-400" />
                            <input
                                ref={inputRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Type to search..."
                                className="w-full px-4 py-4 text-base bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder-gray-400"
                            />
                            {isLoading && <Loader2 className="w-5 h-5 text-emerald-500 animate-spin mr-2" />}
                            <button 
                                onClick={() => setIsOpen(false)} 
                                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

              
                        <div className="overflow-y-auto p-2 custom-scrollbar">
                            {!hasResults && !isLoading && query.length >= 2 && (
                                <div className="flex flex-col items-center justify-center py-12 text-gray-400 dark:text-gray-500">
                                    <Search className="w-12 h-12 mb-3 opacity-20" />
                                    <p className="text-sm font-medium">No results found for "{query}"</p>
                                    <p className="text-xs mt-1">Try searching with different keywords</p>
                                </div>
                            )}
                            
                            {!hasResults && !isLoading && query.length < 2 && (
                                <div className="flex flex-col items-center justify-center py-12 text-gray-400 dark:text-gray-500">
                                    <Search className="w-10 h-10 mb-2 opacity-30" />
                                    <p className="text-sm">Type at least 2 characters to search...</p>
                                </div>
                            )}

                            {Object.entries(results).map(([category, items]) => {
                                const Icon = ICONS[category] || ICONS.default;
                                const categoryName = category.charAt(0).toUpperCase() + category.slice(1).replace('_', ' ');
                                const colorClass = getCategoryColor(category);
                                
                                return (
                                    <div key={category} className="mb-4">
                                        <h3 className="px-3 py-2 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                                            {categoryName}
                                        </h3>
                                        <ul className="space-y-1">
                                            {items.map((item) => (
                                                <li key={`${category}-${item.id}`}>
                                                    <button
                                                        onClick={() => handleSelect(item.url)}
                                                        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800/80 transition-all duration-150 text-left group border border-transparent hover:border-gray-200 dark:hover:border-slate-700"
                                                    >
                                                        <div className={`p-2.5 rounded-lg transition-colors ${colorClass}`}>
                                                            <Icon className="w-4 h-4" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                                                {item.title}
                                                            </p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                                                                {item.subtitle}
                                                            </p>
                                                        </div>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                );
                            })}
                        </div>

                 
                        <div className="px-4 py-3 bg-gray-50 dark:bg-slate-950 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1.5">
                                    <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded text-[10px] font-medium shadow-sm">↑↓</kbd> 
                                    Navigate
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded text-[10px] font-medium shadow-sm">↵</kbd> 
                                    Open
                                </span>
                            </div>
                            <span className="flex items-center gap-1.5">
                                <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded text-[10px] font-medium shadow-sm">esc</kbd> 
                                Close
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}