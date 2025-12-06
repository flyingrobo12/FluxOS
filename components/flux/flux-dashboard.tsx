import React from 'react';

export default function FluxDashboard({ title, data }: { title: string, data: any[] }) {
    if (!data || data.length === 0) return null;

    const keys = Object.keys(data[0]);

    return (
        <div className="w-full mt-4 animate-in fade-in slide-in-from-bottom-6 duration-700">
            {/* App Header */}
            <div className="flex items-center justify-between mb-4 px-1">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 shadow-lg shadow-blue-500/20" />
                    <h2 className="text-xl font-bold text-gray-900 tracking-tight">{title}</h2>
                </div>
                <div className="px-3 py-1 rounded-full bg-white border border-gray-200 text-[10px] font-bold text-gray-400 shadow-sm">
                    LIVE PREVIEW
                </div>
            </div>

            {/* Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.map((item, i) => (
                    <div key={i} className="flux-card p-6 hover:scale-[1.02] transition-transform duration-300">
                        {keys.slice(0, 4).map((k) => (
                            <div key={k} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                                <span className="text-xs font-semibold text-gray-400 uppercase">{k}</span>
                                <span className="text-sm font-medium text-gray-800">{String(item[k])}</span>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
