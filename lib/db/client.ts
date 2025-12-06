import { PGlite } from '@electric-sql/pglite';

// Use a singleton to manage the worker
class GhostDBClient {
    private static instance: GhostDBClient;
    private worker: Worker | null = null;
    private pendingRequests = new Map<string, { resolve: (val: any) => void; reject: (err: any) => void }>();
    private listeners = new Set<() => void>();

    private constructor() {
        if (typeof window !== 'undefined') {
            this.initWorker();
        }
    }

    public static getInstance(): GhostDBClient {
        if (!GhostDBClient.instance) {
            GhostDBClient.instance = new GhostDBClient();
        }
        return GhostDBClient.instance;
    }

    private initWorker() {
        this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });

        this.worker.onmessage = (event) => {
            const { type, id, result, error } = event.data;

            if (type === 'MUTATION_DETECTED') {
                this.notifyListeners();
                return;
            }

            const request = this.pendingRequests.get(id);
            if (request) {
                if (type === 'ERROR') {
                    request.reject(new Error(error));
                } else {
                    request.resolve(result);
                }
                this.pendingRequests.delete(id);
            }
        };
    }

    public async query(sql: string, params: any[] = []): Promise<any> {
        if (!this.worker) this.initWorker();

        return new Promise((resolve, reject) => {
            const id = crypto.randomUUID();
            this.pendingRequests.set(id, { resolve, reject });
            this.worker!.postMessage({ type: 'QUERY', sql, params, id });
        });
    }

    public async export(): Promise<Blob> {
        if (!this.worker) this.initWorker();
        return new Promise((resolve, reject) => {
            const id = crypto.randomUUID();
            this.pendingRequests.set(id, { resolve, reject });
            this.worker!.postMessage({ type: 'EXPORT', id });
        });
    }

    public async import(blob: Blob): Promise<void> {
        if (!this.worker) this.initWorker();
        return new Promise((resolve, reject) => {
            const id = crypto.randomUUID();
            this.pendingRequests.set(id, { resolve, reject });
            this.worker!.postMessage({ type: 'IMPORT', blob, id });
        });
    }

    public subscribe(callback: () => void) {
        this.listeners.add(callback);
        return () => this.listeners.delete(callback);
    }

    private notifyListeners() {
        this.listeners.forEach((cb) => cb());
    }
}

export const GhostDB = GhostDBClient.getInstance();
