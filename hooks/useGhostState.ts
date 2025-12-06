"use client";

import { useEffect, useState, useCallback } from 'react';
import { GhostDB } from '@/lib/db/client';

export function useGhostState<T = any>(sql: string, params: any[] = []) {
    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        try {
            // Don't set loading to true on refetches to avoid flickering
            // setLoading(true); 
            const result = await GhostDB.query(sql, params);
            // PGlite returns { rows: [...] } usually, but our worker returns raw result or rows depending on query
            // Let's assume standard PGlite return or normalize it in worker. 
            // In worker we did: self.postMessage({ type: 'SUCCESS', id, result });
            // PGlite .query returns object with .rows
            if (result && Array.isArray(result.rows)) {
                setData(result.rows);
            } else if (Array.isArray(result)) {
                setData(result);
            } else {
                // Handle non-select queries or empty results
                setData([]);
            }
            setError(null);
        } catch (err: any) {
            console.error("GhostDB Error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [sql, JSON.stringify(params)]);

    useEffect(() => {
        // Initial Fetch
        fetchData();

        // Reactive Subscription
        // usage: GhostDB.subscribe(() => fetchData())
        const unsubscribe = GhostDB.subscribe(fetchData);

        return () => {
            unsubscribe();
        };
    }, [fetchData]);

    return { data, loading, error, refetch: fetchData };
}
