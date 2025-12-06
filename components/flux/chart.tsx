"use client";

import * as React from 'react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
} from 'recharts';
import { FluxCard } from './core';

interface FluxChartProps {
    type: 'bar' | 'line' | 'pie';
    data: any[];
    index: string;
    categories: string[];
    colors?: string[];
    title?: string;
    className?: string; // Add className here as optional
}

const DEFAULT_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e'];

export function FluxChart({
    type,
    data,
    index,
    categories,
    colors = DEFAULT_COLORS,
    title,
    className,
}: FluxChartProps) {
    return (
        <FluxCard title={title} className={className}>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    {type === 'bar' ? (
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                            <XAxis
                                dataKey={index}
                                stroke="rgba(255,255,255,0.5)"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="rgba(255,255,255,0.5)"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `${value}`}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(23, 23, 23, 0.9)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px',
                                    color: '#fff'
                                }}
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            />
                            {categories.map((cat, i) => (
                                <Bar
                                    key={cat}
                                    dataKey={cat}
                                    fill={colors[i % colors.length]}
                                    radius={[4, 4, 0, 0]}
                                    animationDuration={1500}
                                />
                            ))}
                        </BarChart>
                    ) : type === 'line' ? (
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                            <XAxis
                                dataKey={index}
                                stroke="rgba(255,255,255,0.5)"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="rgba(255,255,255,0.5)"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(23, 23, 23, 0.9)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px',
                                    color: '#fff'
                                }}
                            />
                            {categories.map((cat, i) => (
                                <Line
                                    key={cat}
                                    type="monotone"
                                    dataKey={cat}
                                    stroke={colors[i % colors.length]}
                                    strokeWidth={3}
                                    dot={{ r: 4, strokeWidth: 0, fill: colors[i % colors.length] }}
                                />
                            ))}
                        </LineChart>
                    ) : (
                        <PieChart>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(23, 23, 23, 0.9)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px',
                                    color: '#fff'
                                }}
                            />
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={90}
                                paddingAngle={5}
                                dataKey={categories[0]}
                                nameKey={index}
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                ))}
                            </Pie>
                        </PieChart>
                    )}
                </ResponsiveContainer>
            </div>
        </FluxCard>
    );
}
