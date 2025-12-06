import { z } from 'zod';
import { FluxCard, FluxInput, FluxMetric } from './core';
import { FluxTable } from './table';
import { FluxChart } from './chart';

// --- Zod Schemas ---

export const FluxCardSchema = z.object({
    component: z.literal('FluxCard'),
    props: z.object({
        title: z.string().optional(),
        children: z.any().optional(), // In a real scenario, this would be recursive
        className: z.string().optional(),
    }),
});

export const FluxInputSchema = z.object({
    component: z.literal('FluxInput'),
    props: z.object({
        label: z.string(),
        placeholder: z.string().optional(),
        defaultValue: z.string().optional(),
        type: z.string().optional(),
        className: z.string().optional(),
    }),
});

export const FluxMetricSchema = z.object({
    component: z.literal('FluxMetric'),
    props: z.object({
        label: z.string(),
        value: z.union([z.string(), z.number()]),
        trend: z.object({
            value: z.number(),
            isUp: z.boolean(),
        }).optional(),
        className: z.string().optional(),
    }),
});

export const FluxTableSchema = z.object({
    component: z.literal('FluxTable'),
    props: z.object({
        title: z.string().optional(),
        data: z.array(z.record(z.any())),
        columns: z.array(z.object({
            header: z.string(),
            accessorKey: z.string(),
        })),
    }),
});

export const FluxChartSchema = z.object({
    component: z.literal('FluxChart'),
    props: z.object({
        title: z.string().optional(),
        type: z.enum(['bar', 'line', 'pie']),
        data: z.array(z.record(z.any())),
        index: z.string(),
        categories: z.array(z.string()),
        colors: z.array(z.string()).optional(),
    }),
});

export const UIComponentSchema = z.discriminatedUnion('component', [
    FluxCardSchema,
    FluxInputSchema,
    FluxMetricSchema,
    FluxTableSchema,
    FluxChartSchema,
]);

export type UIComponent = z.infer<typeof UIComponentSchema>;

// --- Component Registry ---

export const ComponentRegistry: Record<string, React.ComponentType<any>> = {
    FluxCard,
    FluxInput,
    FluxMetric,
    FluxTable,
    FluxChart,
};
// --- Anchor Protocol ---
import SQLExecutor from './sql-executor';

export const FluxRegistry = {
    SQLExecutor: SQLExecutor,
};

export function ManifestAnchor() {
    return <div className="hidden"><SQLExecutor sql="" /></div>;
}
