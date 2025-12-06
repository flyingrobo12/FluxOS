import { LayoutGroup, motion } from 'framer-motion';
import { ReactNode } from 'react';

interface FluxCanvasProps {
    children: ReactNode;
    id?: string;
}

export function FluxCanvas({ children, id = 'flux-canvas' }: FluxCanvasProps) {
    return (
        <LayoutGroup id={id}>
            <motion.div
                layout
                className="w-full h-full flex flex-col gap-6 p-6 overflow-y-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                {children}
            </motion.div>
        </LayoutGroup>
    );
}
