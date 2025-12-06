'use server';

import { streamUI } from 'ai/rsc';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { ComponentRegistry } from '@/components/flux/registry';
// DIRECT DEFAULT IMPORT (Critical for stability)
import SQLExecutor from '@/components/flux/sql-executor';

export async function submitFluxAction(input: string) {
    'use server';

    try {
        const result = await streamUI({
            model: google('gemini-2.5-flash'), // High speed, high limits
            system: `You are FluxOS. You manage a local SQL database and render UI.

SYSTEM INSTRUCTIONS:
1. DATABASE FIRST: Your primary memory is the local SQL database. 
   - Always check if a table exists before querying it.
   - If a user implies a data structure (e.g. "my tasks"), CREATE it if it doesn't exist.
2. REACTIVE UI: The UI is "Liquid". It morphs based on data.
   - Use 'render_interface' to show data.
   - Use 'execute_sql' to manipulate data.
`,
            prompt: input,
            tools: {
                execute_sql: {
                    description: 'Execute a SQL query on the local Ghost Database',
                    parameters: z.object({
                        sql: z.string().describe('The SQL query to execute'),
                    }),
                    generate: async ({ sql }) => {
                        return <SQLExecutor sql={sql} />;
                    },
                },
                render_interface: {
                    description: "Render a specific React component.",
                    parameters: z.object({
                        component: z.enum(['FluxCard', 'FluxInput', 'FluxMetric', 'FluxTable', 'FluxChart']),
                        props: z.record(z.any()).describe("Props for the component."),
                    }),
                    generate: async ({ component, props }) => {
                        const Component = ComponentRegistry[component];
                        if (!Component) {
                            return <div>Error: Component {component} not found </div>;
                        }
                        return <Component {...props} />;
                    },
                },
            },
        });

        return result.value;

    } catch (error: any) {
        console.error("AI Generation Error:", error);
        return (
            <div className="p-4 mt-4 rounded-lg bg-red-900/20 border border-red-500/50 text-red-200 text-xs font-mono">
                <div className="flex items-center gap-2 mb-2 font-bold uppercase tracking-wider">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    System Error
                </div>
                <div>{error.message || "The AI Provider rejected the request."}</div>
            </div>
        );
    }
}
