import type { ReactNode } from "react";

export function Seg<T extends number>({ label, value, options, onChange, unit = "" }: {
  label: string; value: T; options: readonly T[]; onChange: (v: T) => void; unit?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] uppercase tracking-wider text-[var(--muted)]">{label}</span>
      <div className="flex overflow-hidden rounded border border-[var(--border)]">
        {options.map((o) => (
          <button key={o} onClick={() => onChange(o)}
            className={`px-2.5 py-1 font-mono text-xs ${o === value ? "bg-[var(--accent)] text-black" : "bg-[var(--panelAlt)] hover:bg-[var(--border)]"}`}>
            {o}{unit}
          </button>
        ))}
      </div>
    </div>
  );
}

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-b border-[var(--border)] p-3">
    <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-[var(--muted)]">{title}</h3>
    {children}
  </section>
);

export const Slider = ({ label, value, min, max, step, onChange }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void;
}) => (
  <label className="mb-1.5 block text-xs">
    <span className="flex justify-between text-[var(--muted)]"><span>{label}</span><span className="font-mono">{value}</span></span>
    <input type="range" {...{ min, max, step, value }} onChange={(e) => onChange(+e.target.value)} />
  </label>
);

export const Btn = ({ active, className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) => (
  <button {...p} className={`rounded border border-[var(--border)] px-2.5 py-1 text-xs ${active ? "bg-[var(--accent)] text-black" : "bg-[var(--panelAlt)] hover:bg-[var(--border)]"} ${className}`} />
);

export function Stepper({ label, value, min, max, onChange }: {
  label: string; value: number; min: number; max: number; onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] uppercase tracking-wider text-[var(--muted)]">{label}</span>
      <div className="flex items-center overflow-hidden rounded border border-[var(--border)] bg-[var(--panelAlt)] font-mono text-xs">
        <button className="px-2 py-1 hover:bg-[var(--border)]" onClick={() => onChange(Math.max(min, value - 1))}>-</button>
        <span className="w-6 text-center">{value}</span>
        <button className="px-2 py-1 hover:bg-[var(--border)]" onClick={() => onChange(Math.min(max, value + 1))}>+</button>
      </div>
    </div>
  );
}
