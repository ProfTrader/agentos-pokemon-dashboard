type MetricCardTone = "default" | "emerald" | "amber" | "sky";

const toneClasses: Record<MetricCardTone, string> = {
  default: "border-white/8 bg-black/20 text-white",
  emerald: "border-emerald-400/15 bg-emerald-400/8 text-emerald-50",
  amber: "border-amber-300/15 bg-amber-300/8 text-amber-50",
  sky: "border-sky-300/15 bg-sky-300/8 text-sky-50",
};

const noteClasses: Record<MetricCardTone, string> = {
  default: "text-zinc-400",
  emerald: "text-emerald-100/75",
  amber: "text-amber-100/75",
  sky: "text-sky-100/75",
};

const labelClasses: Record<MetricCardTone, string> = {
  default: "text-zinc-500",
  emerald: "text-emerald-200/75",
  amber: "text-amber-200/75",
  sky: "text-sky-200/75",
};

export function MetricCard({
  label,
  value,
  note,
  tone = "default",
}: {
  label: string;
  value: string;
  note: string;
  tone?: MetricCardTone;
}) {
  return (
    <div className={`rounded-[24px] border p-4 ${toneClasses[tone]}`}>
      <p className={`text-xs uppercase tracking-[0.24em] ${labelClasses[tone]}`}>{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      <p className={`mt-2 text-sm ${noteClasses[tone]}`}>{note}</p>
    </div>
  );
}
