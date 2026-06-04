import {
  useGetDashboardMetrics, getGetDashboardMetricsQueryKey,
  useGetRecentOrders, getGetRecentOrdersQueryKey,
  useGetOrderStats, getGetOrderStatsQueryKey,
  useGetRevenueByGateway, getGetRevenueByGatewayQueryKey,
} from "@workspace/api-client-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { ShoppingCart, DollarSign, Clock, CheckCircle2, Users, Package, MessageSquare, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const METRIC_CARDS = [
  { key: "totalOrders", label: "Total Orders", icon: ShoppingCart, format: (v: number) => v.toLocaleString() },
  { key: "totalRevenue", label: "Total Revenue", icon: DollarSign, format: (v: number) => `$${v.toFixed(2)}` },
  { key: "pendingOrders", label: "Pending", icon: Clock, format: (v: number) => v.toLocaleString() },
  { key: "completedOrders", label: "Completed", icon: CheckCircle2, format: (v: number) => v.toLocaleString() },
  { key: "openTickets", label: "Open Tickets", icon: MessageSquare, format: (v: number) => v.toLocaleString() },
  { key: "activeOffers", label: "Active Offers", icon: Package, format: (v: number) => v.toLocaleString() },
  { key: "totalProviders", label: "Providers", icon: Users, format: (v: number) => v.toLocaleString() },
  { key: "failedOrders", label: "Failed Orders", icon: AlertCircle, format: (v: number) => v.toLocaleString() },
];

const STATUS_COLORS: Record<string, string> = {
  completed: "#6366f1",
  processing: "#8b5cf6",
  pending: "#f59e0b",
  failed: "#ef4444",
};

const GATEWAY_COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#f59e0b"];

export default function AdminDashboard() {
  const { data: metrics } = useGetDashboardMetrics({
    query: { queryKey: getGetDashboardMetricsQueryKey() },
  });

  const { data: recentOrders } = useGetRecentOrders({
    query: { queryKey: getGetRecentOrdersQueryKey() },
  });

  const { data: orderStats } = useGetOrderStats({
    query: { queryKey: getGetOrderStatsQueryKey() },
  });

  const { data: revenueByGateway } = useGetRevenueByGateway({
    query: { queryKey: getGetRevenueByGatewayQueryKey() },
  });

  return (
    <div className="p-6 space-y-7">
      <div>
        <h1 className="text-lg font-semibold">Dashboard</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Platform overview</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {METRIC_CARDS.map(({ key, label, icon: Icon, format }) => {
          const value = metrics ? (metrics as any)[key] ?? 0 : 0;
          return (
            <div key={key} className="p-4 rounded-xl border border-white/5 bg-card" data-testid={`metric-${key}`}>
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
              <div className="text-xl font-bold">{format(value)}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order status pie */}
        <div className="p-5 rounded-xl border border-white/5 bg-card">
          <h2 className="text-sm font-medium mb-4">Order Distribution</h2>
          {orderStats && orderStats.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="60%" height={160}>
                <PieChart>
                  <Pie data={orderStats} dataKey="count" nameKey="status" innerRadius={45} outerRadius={70}>
                    {orderStats.map((entry, i) => (
                      <Cell key={i} fill={STATUS_COLORS[entry.status] ?? "#6366f1"} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "hsl(222 60% 4%)", border: "1px solid hsl(216 20% 12%)", borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: "hsl(213 31% 91%)" }}
                    itemStyle={{ color: "hsl(213 31% 91%)" }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-2">
                {orderStats.map((s) => (
                  <div key={s.status} className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[s.status] ?? "#6366f1" }} />
                    <span className="text-muted-foreground capitalize">{s.status}</span>
                    <span className="font-medium ml-auto">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-sm text-muted-foreground">No order data yet</div>
          )}
        </div>

        {/* Revenue by gateway */}
        <div className="p-5 rounded-xl border border-white/5 bg-card">
          <h2 className="text-sm font-medium mb-4">Revenue by Gateway</h2>
          {revenueByGateway && revenueByGateway.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={revenueByGateway} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(216 20% 12%)" />
                <XAxis dataKey="gateway" tick={{ fill: "hsl(215 16% 47%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "hsl(215 16% 47%)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip
                  contentStyle={{ background: "hsl(222 60% 4%)", border: "1px solid hsl(216 20% 12%)", borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: "hsl(213 31% 91%)" }}
                  itemStyle={{ color: "hsl(213 31% 91%)" }}
                  formatter={(v: number) => `$${v.toFixed(2)}`}
                />
                <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                  {revenueByGateway.map((_, i) => (
                    <Cell key={i} fill={GATEWAY_COLORS[i % GATEWAY_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-sm text-muted-foreground">No revenue data yet</div>
          )}
        </div>
      </div>

      {/* Recent orders */}
      <div className="p-5 rounded-xl border border-white/5 bg-card">
        <h2 className="text-sm font-medium mb-4">Recent Orders</h2>
        {!recentOrders || recentOrders.length === 0 ? (
          <div className="text-sm text-muted-foreground text-center py-8">No orders yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground border-b border-white/5">
                  <th className="text-left pb-2 pr-4 font-medium">ID</th>
                  <th className="text-left pb-2 pr-4 font-medium">Email</th>
                  <th className="text-left pb-2 pr-4 font-medium">Target</th>
                  <th className="text-left pb-2 pr-4 font-medium">Amount</th>
                  <th className="text-left pb-2 pr-4 font-medium">Gateway</th>
                  <th className="text-left pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/2" data-testid={`row-order-${order.id}`}>
                    <td className="py-2.5 pr-4 text-muted-foreground font-mono text-xs">#{order.id}</td>
                    <td className="py-2.5 pr-4 truncate max-w-[140px]">{order.buyerEmail}</td>
                    <td className="py-2.5 pr-4 font-medium">@{order.targetUsername}</td>
                    <td className="py-2.5 pr-4">${Number(order.amountPaid).toFixed(2)}</td>
                    <td className="py-2.5 pr-4 capitalize text-muted-foreground">{order.gatewayUsed}</td>
                    <td className="py-2.5">
                      <Badge
                        className={`text-xs border-0 ${
                          order.status === "completed" ? "bg-green-500/10 text-green-400" :
                          order.status === "processing" ? "bg-blue-500/10 text-blue-400" :
                          order.status === "failed" ? "bg-red-500/10 text-red-400" :
                          "bg-yellow-500/10 text-yellow-400"
                        }`}
                      >
                        {order.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
