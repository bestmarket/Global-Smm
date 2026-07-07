import { useState } from "react";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Search, Clock, CheckCircle2, XCircle, Loader2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import PublicNav from "@/components/public-nav";
import SeoHead from "@/components/seo-head";

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ComponentType<any> }> = {
  pending: { label: "Pending Payment", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20", icon: Clock },
  processing: { label: "Processing", color: "bg-blue-500/10 text-blue-400 border-blue-500/20", icon: Loader2 },
  completed: { label: "Completed", color: "bg-green-500/10 text-green-400 border-green-500/20", icon: CheckCircle2 },
  failed: { label: "Failed", color: "bg-red-500/10 text-red-400 border-red-500/20", icon: XCircle },
};

export default function TrackPage() {
  const [orderId, setOrderId] = useState("");
  const [searchId, setSearchId] = useState<number | null>(null);

  const { data: order, isLoading, isError } = useGetOrder(searchId ?? 0, {
    query: { enabled: !!searchId, queryKey: getGetOrderQueryKey(searchId ?? 0) },
  });

  function handleSearch() {
    const id = parseInt(orderId, 10);
    if (id > 0) setSearchId(id);
  }

  const statusConfig = order ? (STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending) : null;

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Package className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Track Your Order</h1>
          <p className="text-sm text-muted-foreground">Enter your order ID to check delivery status.</p>
        </div>

        <div className="flex gap-2 mb-8">
          <Input
            placeholder="Order ID (e.g. 1042)"
            value={orderId}
            onChange={e => setOrderId(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            type="number"
            data-testid="input-order-id"
          />
          <Button onClick={handleSearch} disabled={isLoading} className="shrink-0" data-testid="button-track">
            <Search className="w-4 h-4" />
          </Button>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!isLoading && isError && searchId && (
          <div className="p-5 rounded-xl border border-red-500/20 bg-red-500/5 text-center">
            <XCircle className="w-8 h-8 text-red-400 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Order #{searchId} not found.</p>
          </div>
        )}

        {order && statusConfig && (
          <div className="p-5 rounded-xl border border-white/5 bg-card space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Order #{order.id}</span>
              <Badge className={`border text-xs ${statusConfig.color}`}>
                <statusConfig.icon className="w-3 h-3 mr-1" />
                {statusConfig.label}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Target</div>
                <div className="font-medium">@{order.targetUsername}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Quantity</div>
                <div className="font-medium">{order.quantity.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Amount Paid</div>
                <div className="font-medium">${Number(order.amountPaid).toFixed(2)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Gateway</div>
                <div className="font-medium capitalize">{order.gatewayUsed}</div>
              </div>
            </div>
            {order.providerOrderId && (
              <div className="pt-3 border-t border-white/5">
                <div className="text-xs text-muted-foreground mb-1">Provider Reference</div>
                <div className="text-xs font-mono text-muted-foreground">{order.providerOrderId}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
