"use client";

import * as React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// --- FluxCard ---
interface FluxCardProps extends HTMLMotionProps<'div'> {
    title?: string;
}

export const FluxCard = React.forwardRef<HTMLDivElement, FluxCardProps>(
    ({ className, title, children, ...props }, ref) => {
        return (
            <motion.div
                ref={ref}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn('flux-panel p-6 flex flex-col gap-4', className)}
                {...props}
            >
                {title && (
                    <h3 className="text-lg font-medium text-white/90 tracking-tight">
                        {title}
                    </h3>
                )}
                <motion.div className="relative z-10">{children}</motion.div>
            </motion.div>
        );
    }
);
FluxCard.displayName = 'FluxCard';

// --- FluxInput ---
interface FluxInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
}

export const FluxInput = React.forwardRef<HTMLInputElement, FluxInputProps>(
    ({ className, label, id, ...props }, ref) => {
        const generatedId = React.useId();
        const inputId = id || generatedId;

        return (
            <div className="group relative pt-4">
                <input
                    ref={ref}
                    id={inputId}
                    placeholder=" "
                    className={cn(
                        'flux-input w-full peer text-white placeholder-transparent',
                        className
                    )}
                    {...props}
                />
                <label
                    htmlFor={inputId}
                    className="absolute left-0 top-4 text-white/50 text-sm transition-all 
            peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:text-white/50
            peer-focus:-top-0 peer-focus:text-xs peer-focus:text-blue-400
            peer-not-placeholder-shown:-top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-blue-400"
                >
                    {label}
                </label>
            </div>
        );
    }
);
FluxInput.displayName = 'FluxInput';

// --- FluxMetric ---
interface FluxMetricProps extends HTMLMotionProps<'div'> {
    value: string | number;
    label: string;
    trend?: { value: number; isUp: boolean };
}

export const FluxMetric = React.forwardRef<HTMLDivElement, FluxMetricProps>(
    ({ className, value, label, trend, ...props }, ref) => {
        return (
            <FluxCard ref={ref} className={cn('items-center justify-center text-center', className)} {...props}>
                <span className="text-sm text-white/60 uppercase tracking-widest font-semibold">{label}</span>
                <motion.span
                    className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50"
                    initial={{ filter: 'blur(10px)' }}
                    animate={{ filter: 'blur(0px)' }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                >
                    {value}
                </motion.span>
                {trend && (
                    <span className={cn('text-xs font-mono', trend.isUp ? 'text-green-400' : 'text-red-400')}>
                        {trend.isUp ? '↑' : '↓'} {trend.value}%
                    </span>
                )}
            </FluxCard>
        );
    }
);
FluxMetric.displayName = 'FluxMetric';
