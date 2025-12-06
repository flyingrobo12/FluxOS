import React from 'react';

export default function SQLExecutor({ sql }: { sql: string }) {
    return (
        <div className="w-full p-4 rounded-xl bg-gray-50 border border-gray-200 font-mono text-[10px] text-gray-500 overflow-x-auto my-2">
            <div className="flex items-center gap-2 mb-2 uppercase tracking-widest font-semibold text-gray-400">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Backend Execution Log
            </div>
            <pre>{sql}</pre>
        </div>
    );
}
