"use client";

import SQLExecutor from './sql-executor';

export function ManifestAnchor() {
    return (
        <div className="hidden">
            <SQLExecutor sql="ANCHOR_PRELOAD" />
        </div>
    );
}
