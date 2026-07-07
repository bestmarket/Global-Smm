import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { TrendingUp, DollarSign, Package, Percent, AlertCircle, Loader2, Trophy, Zap } from "lucide-react";

interface MarginRow {
  revenue: number;
  cost: number;
  profit: number;
  marginPct: number;
  totalOrders: number;
}

interface AnalyticsData {
  summary: MarginRow;
  byPlatform: ({ platform: string; slug: string } & MarginRow)[];
  byProvider: ({ provider: string } & MarginRow)[];
  topOffers: ({
    offerTitle: string; platform: string; retailPerK: number; wholesalePerK: number;
    markupPct: number | null;
  } & MarginRow)[];
}

const COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#f59e0b", "#10b981", "#f43f5e", "#3b82f6", "#a855f7"];

const fmt$ = (v: number) => `$${v.toFixed(2)}`;
const fmtPct = (v: number) => `${v.toFixed(1)}%`;

function StatCard({ label, value, sub, icon: Icon, accent = "text-primary" }: {
  label: string; value: string; sub?: string; icon: any; accent?: string;
}) {
  return (
    <div className="rounded-xl border border-white/5 bg-card p-4 flex items-start gap-3">
      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className={`w-4 h-4 ${accent}`} />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-bold mt-0.5">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-white/10 rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="font-medium mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.name.includes("%") ? fmtPct(p.value) : fmt$(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function AdminAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/analytics/margin", { credentials: "include" })
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(String(e?.message ?? e)); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 flex flex-col items-center justify-center h-64 gap-2 text-muted-foreground">
        <AlertCircle className="w-8 h-8" />
        <p className="text-sm">{error ?? "Failed to load analytics"}</p>
      </div>
    );
  }

  const { summary, byPlatform, byProvider, topOffers } = data;

  const platformChartData = byPlatform.map(r => ({
    name: r.platform,
    Revenue: +r.revenue.toFixed(2),
    Cost: +r.cost.toFixed(2),
    Profit: +r.profit.toFixed(2),
    "Margin %": +r.marginPct.toFixed(1),
  }));

  const providerPieData = byProvider.filter(r => r.revenue > 0).map(r => ({
    name: r.provider,
    value: +r.revenue.toFixed(2),
  }));

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Profit & Margin Analytics</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Revenue vs. wholesale cost across all completed and processing orders</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Revenue" value={fmt$(summary.revenue)} icon={DollarSign} accent="text-green-400" />
        <StatCard label="Wholesale Cost" value={fmt$(summary.cost)} sub="What you pay providers" icon={Package} accent="text-orange-400" />
        <StatCard label="Gross Profit" value={fmt$(summary.profit)} sub={`${fmtPct(summary.marginPct)} margin`} icon={TrendingUp} accent="text-primary" />
        <StatCard label="Avg. Margin" value={fmtPct(summary.marginPct)} sub={`${summary.totalOrders.toLocaleString()} orders`} icon={Percent} accent="text-purple-400" />
      </div>

      {summary.revenue === 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 flex gap-3 items-start">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-sm text-muted-foreground">
            <p className="font-semibold text-amber-400 mb-1">No completed orders yet</p>
            <p>Margin data will appear here once orders with <strong>completed</strong> or <strong>processing</strong> status exist. Offers need a <strong>wholesale price</strong> set to show accurate cost figures.</p>
          </div>
        </div>
      )}

      {/* Platform revenue vs cost bar chart */}
      {byPlatform.length > 0 && (
        <div className="rounded-xl border border-white/5 bg-card p-4 space-y-3">
          <h2 className="text-sm font-semibold">Revenue vs. Cost by Platform</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={platformChartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9ca3af" }} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={v => `$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Cost" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Margin % by platform + provider pie side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {byPlatform.length > 0 && (
          <div className="rounded-xl border border-white/5 bg-card p-4 space-y-3">
            <h2 className="text-sm font-semibold">Margin % by Platform</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={platformChartData} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={v => `${v}%`} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: "#9ca3af" }} width={72} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Margin %" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {providerPieData.length > 0 && (
          <div className="rounded-xl border border-white/5 bg-card p-4 space-y-3">
            <h2 className="text-sm font-semibold">Revenue by Provider</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={providerPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={{ stroke: "rgba(255,255,255,0.2)" }}>
                  {providerPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => fmt$(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Top offers by profit */}
      {topOffers.length > 0 && (
        <div className="rounded-xl border border-white/5 bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold">Top Offers by Profit</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-card/50">
                <tr className="text-muted-foreground border-b border-white/5">
                  <th className="text-left px-4 py-2.5 font-medium">#</th>
                  <th className="text-left px-4 py-2.5 font-medium">Offer</th>
                  <th className="text-left px-4 py-2.5 font-medium">Platform</th>
                  <th className="text-right px-4 py-2.5 font-medium">Orders</th>
                  <th className="text-right px-4 py-2.5 font-medium">Revenue</th>
                  <th className="text-right px-4 py-2.5 font-medium">Cost</th>
                  <th className="text-right px-4 py-2.5 font-medium text-green-400">Profit</th>
                  <th className="text-right px-4 py-2.5 font-medium text-primary">Markup</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {topOffers.map((o, i) => (
                  <tr key={i} className="hover:bg-white/2">
                    <td className="px-4 py-2.5 text-muted-foreground font-mono">{i + 1}</td>
                    <td className="px-4 py-2.5 font-medium truncate max-w-[180px]">{o.offerTitle}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{o.platform}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{o.totalOrders.toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{fmt$(o.revenue)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-orange-400">{fmt$(o.cost)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-green-400">{fmt$(o.profit)}</td>
                    <td className="px-4 py-2.5 text-right">
                      {o.markupPct !== null ? (
                        <span className="text-primary font-semibold">{fmtPct(o.markupPct)}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* By provider table */}
      {byProvider.length > 0 && (
        <div className="rounded-xl border border-white/5 bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold">Margin by Provider</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-card/50">
                <tr className="text-muted-foreground border-b border-white/5">
                  <th className="text-left px-4 py-2.5 font-medium">Provider</th>
                  <th className="text-right px-4 py-2.5 font-medium">Orders</th>
                  <th className="text-right px-4 py-2.5 font-medium">Revenue</th>
                  <th className="text-right px-4 py-2.5 font-medium">Cost</th>
                  <th className="text-right px-4 py-2.5 font-medium text-green-400">Profit</th>
                  <th className="text-right px-4 py-2.5 font-medium text-primary">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {byProvider.map((r, i) => (
                  <tr key={i} className="hover:bg-white/2">
                    <td className="px-4 py-2.5 font-medium">{r.provider}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{r.totalOrders.toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{fmt$(r.revenue)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-orange-400">{fmt$(r.cost)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-green-400">{fmt$(r.profit)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <span className={`font-semibold ${r.marginPct >= 30 ? "text-green-400" : r.marginPct >= 10 ? "text-amber-400" : "text-red-400"}`}>
                        {fmtPct(r.marginPct)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
