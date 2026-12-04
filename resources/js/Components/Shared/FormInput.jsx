// resources/js/Components/Shared/FormInput.jsx
import { Eye, EyeOff, ChevronDown, AlertCircle } from 'lucide-react';
import { cn } from '../../Utils/cn.js';

export default function FormInput({
    label,
    name,
    value,
    onChange,
    error,
    icon: Icon,
    type = 'text',
    required = false,
    disabled = false,
    placeholder,
    autoComplete,
    rows = 2,
    options = [],
    showPassword = false,
    onTogglePassword,
}) {
    const hasLeftIcon = Icon && !['password', 'date', 'number', 'select', 'textarea'].includes(type);
    const leftPadding = hasLeftIcon ? 'pl-10' : 'pl-4';
    const rightPadding = type === 'password' && onTogglePassword ? 'pr-10' : 'pr-4';

    const baseClasses = cn(
        'form-input',
        leftPadding,
        rightPadding,
        error && 'border-red-500 focus:border-red-500 focus:ring-red-500/20 dark:focus:ring-red-900/30'
    );

    const renderInputContent = () => {
        switch (type) {
            case 'password':
                return (
                    <>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name={name}
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            disabled={disabled}
                            placeholder={placeholder}
                            autoComplete={autoComplete}
                            className={baseClasses}
                        />
                        {onTogglePassword && (
                            <button
                                type="button"
                                onClick={onTogglePassword}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                tabIndex={-1}
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        )}
                    </>
                );

            case 'select':
                return (
                    <select
                        name={name}
                        value={String(value)}
                        onChange={(e) => onChange(e.target.value)}
                        disabled={disabled}
                        className={cn(baseClasses, 'appearance-none cursor-pointer')}
                    >
                        {placeholder && (
                            <option key="__default__" value="">
                                {placeholder}
                            </option>
                        )}
                        {options.map((opt, index) => (
                            <option
                                key={opt.value ?? `opt-${index}`}
                                value={opt.value}
                            >
                                {opt.label}
                            </option>
                        ))}
                    </select>
                );

            case 'textarea':
                return (
                    <textarea
                        name={name}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        rows={rows}
                        disabled={disabled}
                        placeholder={placeholder}
                        className={cn(baseClasses, 'resize-none pt-2.5')}
                    />
                );

            default:
                return (
                    <input
                        type={type}
                        name={name}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        disabled={disabled}
                        placeholder={placeholder}
                        autoComplete={autoComplete}
                        className={baseClasses}
                    />
                );
        }
    };

    return (
        <div className="w-full">
            {label && (
                <label className="form-label">
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}

            <div className="relative">
                {hasLeftIcon && (
                    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                )}
                {renderInputContent()}
            </div>

            {error && (
                <p className="form-error">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {error}
                </p>
            )}
        </div>
    );
}