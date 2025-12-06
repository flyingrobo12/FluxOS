import React from 'react';

// NOTE: No "use client" here. This is now a Server Component.
// It will be streamed as pre-rendered HTML/RSC payload.
export default function SQLExecutor({ sql }: { sql: string }) {
    return (
        <div className="w-full p-4 my-2 rounded-lg bg-black/40 border border-blue-500/20 text-blue-300 font-mono text-xs overflow-x-auto">
            <div className="flex items-center gap-2 mb-2 opacity-50 uppercase tracking-widest text-[10px]">
                {/* We can still use CSS animations on the server */}
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                Ghost Database Execution
            </div>
            <pre>{sql}</pre>
        </div>
    );
}
