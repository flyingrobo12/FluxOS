'use server';

import { streamUI } from 'ai/rsc';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
// Import the Server Component
import SQLExecutor from '@/components/flux/sql-executor';

export async function submitUserMessage(input: string) {
    'use server';

    try {
        const result = await streamUI({
            model: google('gemini-2.5-flash'), // Or 'gemini-1.5-flash'
            system: "You are FluxOS. You manage a local SQL database. If the user asks for data, generate a SQL query using the `execute_sql` tool. Execute the query immediately.",
            prompt: input,
            tools: {
                execute_sql: {
                    description: 'Execute a SQL query on the local Ghost Database',
                    parameters: z.object({
                        sql: z.string().describe('The SQL query to execute'),
                    }),
                    generate: async ({ sql }) => {
                        // Streaming a Server Component is much simpler for the bundler
                        return <SQLExecutor sql={ sql } />;
                    },
                },
            },
        });

        return result.value;

    } catch (error: any) {
        console.error("AI Error:", error);
        return (
            <div className= "p-4 bg-red-950/30 border border-red-900 text-red-400 rounded" >
            System Error: { error.message }
        </div>
    );
    }
}
