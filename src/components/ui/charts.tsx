/* Lightweight, dependency-free SVG charts */

export function BarChart({
  data,
  color = "#0891b2",
  height = 190,
  format = (n: number) => String(n),
}: {
  data: { label: string; value: number }[];
  color?: string;
  height?: number;
  format?: (value: number) => string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div>
      <div className="flex items-end justify-between gap-2" style={{ height }}>
        {data.map((item) => (
          <div
            key={item.label}
            className="group flex h-full flex-1 flex-col items-center justify-end"
          >
            <span className="mb-1 text-[10px] font-semibold text-slate-500 opacity-0 transition group-hover:opacity-100">
              {format(item.value)}
            </span>
            <div
              className="w-full max-w-11 rounded-t-lg transition-all group-hover:opacity-80"
              style={{
                height: `${Math.max((item.value / max) * 100, item.value > 0 ? 4 : 0)}%`,
                background: color,
              }}
              title={`${item.label}: ${format(item.value)}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between gap-2 border-t border-slate-100 pt-2">
        {data.map((item) => (
          <span key={item.label} className="flex-1 text-center text-[11px] text-slate-400">
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function AreaChart({
  data,
  color = "#0891b2",
  height = 200,
  format = (n: number) => String(n),
}: {
  data: { label: string; value: number }[];
  color?: string;
  height?: number;
  format?: (value: number) => string;
}) {
  const w = 600;
  const h = 200;
  const pad = 16;
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = data.length > 1 ? (w - pad * 2) / (data.length - 1) : 0;
  const points = data.map((d, i) => ({
    x: pad + i * step,
    y: h - pad - (d.value / max) * (h - pad * 2),
    ...d,
  }));
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = points.length
    ? `${line} L${points[points.length - 1].x},${h - pad} L${points[0].x},${h - pad} Z`
    : "";
  const gradientId = `area-${color.replace("#", "")}`;

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }} role="img">
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((t) => (
          <line
            key={t}
            x1={pad}
            x2={w - pad}
            y1={h - pad - t * (h - pad * 2)}
            y2={h - pad - t * (h - pad * 2)}
            stroke="#e2e8f0"
            strokeDasharray="4 4"
          />
        ))}
        <path d={area} fill={`url(#${gradientId})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p) => (
          <circle key={p.label} cx={p.x} cy={p.y} r="4.5" fill="#fff" stroke={color} strokeWidth="2.5">
            <title>{`${p.label}: ${format(p.value)}`}</title>
          </circle>
        ))}
      </svg>
      <div className="flex justify-between px-1 text-[11px] text-slate-400">
        {data.map((d) => (
          <span key={d.label}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

const DONUT_COLORS = ["#0891b2", "#8b5cf6", "#f59e0b", "#10b981", "#f43f5e", "#3b82f6", "#64748b"];

export function DonutChart({
  data,
  centerLabel,
}: {
  data: { label: string; value: number }[];
  centerLabel?: string;
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const radius = 15.9155;
  let offset = 25;

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 36 36" className="h-full w-full" role="img">
          <circle cx="18" cy="18" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="4.5" />
          {total > 0 &&
            data.map((d, i) => {
              const pct = (d.value / total) * 100;
              const el = (
                <circle
                  key={d.label}
                  cx="18"
                  cy="18"
                  r={radius}
                  fill="none"
                  stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
                  strokeWidth="4.5"
                  strokeDasharray={`${pct} ${100 - pct}`}
                  strokeDashoffset={offset}
                >
                  <title>{`${d.label}: ${d.value}`}</title>
                </circle>
              );
              offset -= pct;
              return el;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-900">{total}</span>
          {centerLabel && <span className="text-[10px] uppercase tracking-wide text-slate-400">{centerLabel}</span>}
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
              {d.label}
            </span>
            <span className="font-semibold text-slate-800">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProgressBar({
  value,
  tone,
}: {
  value: number;
  tone?: "cyan" | "amber" | "rose" | "emerald";
}) {
  const auto = value >= 90 ? "rose" : value >= 75 ? "amber" : "cyan";
  const colors = { cyan: "bg-cyan-600", amber: "bg-amber-500", rose: "bg-rose-500", emerald: "bg-emerald-500" };
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full transition-all ${colors[tone ?? auto]}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
