"use client";

import { useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useDialog } from "@/hooks/useDialog";
import { cn } from "@/lib/utils";

const variants = {
  right: { initial: { x: "105%" }, animate: { x: 0 }, className: "right-2 top-2 bottom-2 w-[min(29rem,calc(100vw-1rem))]" },
  top: { initial: { y: "-105%" }, animate: { y: 0 }, className: "inset-x-2 top-2 max-h-[calc(100dvh-1rem)]" },
  center: { initial: { opacity: 0, y: 60, scale: 0.94 }, animate: { opacity: 1, y: 0, scale: 1 }, className: "inset-x-3 bottom-3 max-h-[calc(100dvh-1.5rem)] md:inset-0 md:m-auto md:h-fit md:max-w-4xl" },
} as const;

/** Modal surface. Render inside AnimatePresence. */
export function Sheet({ side, label, onClose, children, className }: { side: keyof typeof variants; label: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(ref, onClose);
  const v = variants[side];
  return (
    <div className="fixed inset-0 z-[60]">
      <motion.div aria-hidden onClick={onClose} className="absolute inset-0 bg-plum/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        data-lenis-prevent
        initial={v.initial}
        animate={v.animate}
        exit={v.initial}
        transition={{ type: "spring", stiffness: 300, damping: 34 }}
        className={cn("absolute flex flex-col overflow-y-auto overscroll-contain rounded-[2rem] bg-cream outline-none", v.className, className)}
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-plum text-cream transition-transform duration-300 ease-pop hover:rotate-90">
          <X size={20} strokeWidth={3} />
        </button>
        {children}
      </motion.div>
    </div>
  );
}
