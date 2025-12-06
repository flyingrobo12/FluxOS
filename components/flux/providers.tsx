"use client";

import { LayoutGroup } from "framer-motion";
import { ReactNode } from "react";

export function FluxProviders({ children }: { children: ReactNode }) {
    return (
        <LayoutGroup>
            {/* TooltipProvider and GhostStateProvider placeholders */}
            {children}
        </LayoutGroup>
    );
}
