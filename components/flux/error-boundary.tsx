"use client";

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { FluxCard } from './core';

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    repairing: boolean;
}

export class FluxErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
        repairing: false,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error, repairing: true };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);

        // Simulate Self-Repair Network Call
        this.attemptRepair(error, errorInfo);
    }

    private attemptRepair = async (error: Error, info: ErrorInfo) => {
        // Here we would call the Server Action `repairUI`
        console.log('Attempting self-repair...');

        // Fake a repair delay
        setTimeout(() => {
            // In a real scenario, we would replace the children with a 'Fixed' version
            // or asking the user to retry.
            // For this demo, we just stop the "glitch" animation and show the error nicely.
            this.setState({ repairing: false });
        }, 3000);
    };

    public render() {
        if (this.state.hasError) {
            if (this.state.repairing) {
                return (
                    <FluxCard className="border-red-500/50 bg-black overflow-hidden relative">
                        <div className="absolute inset-0 bg-red-500/10 animate-pulse" />
                        <div className="relative z-10 flex flex-col items-center justify-center h-32 space-y-2">
                            <div className="text-red-400 font-mono text-sm tracking-widest uppercase animate-bounce">
                                System Failure Detected
                            </div>
                            <div className="text-white/50 text-xs font-mono">
                                Initiating Self-Repair Protocol...
                            </div>
                            {/* Glitch Effect CSS would go here */}
                        </div>
                    </FluxCard>
                );
            }

            return (
                <FluxCard className="border-red-500/50">
                    <h2 className="text-red-400 font-bold">Unrecoverable Error</h2>
                    <p className="text-xs text-white/50 font-mono mt-2">{this.state.error?.message}</p>
                    <button
                        onClick={() => this.setState({ hasError: false })}
                        className="mt-4 px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs rounded transition-colors"
                    >
                        Reset Interface
                    </button>
                </FluxCard>
            );
        }

        return this.props.children;
    }
}
