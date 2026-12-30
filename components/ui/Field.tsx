"use client";

import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = { label: string; error?: string; className?: string } & (
  | ({ multiline?: false } & InputHTMLAttributes<HTMLInputElement>)
  | ({ multiline: true } & TextareaHTMLAttributes<HTMLTextAreaElement>)
);

export function Field({ label, error, className, ...rest }: Props) {
  const id = useId();
  const shared = { id, className: "field mt-2", "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-e` : undefined };
  const { multiline, ...props } = rest;
  return (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {multiline ? <textarea rows={6} {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)} {...shared} /> : <input {...(props as InputHTMLAttributes<HTMLInputElement>)} {...shared} />}
      {error && (
        <p id={`${id}-e`} className="label mt-1.5 text-[#b0123f]">
          {error}
        </p>
      )}
    </div>
  );
}
