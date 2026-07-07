import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Play, Pause, Trash2, RefreshCw, Zap } from "lucide-react";
import {
  useListSubscriptions, getListSubscriptionsQueryKey,
  useCreateSubscription, useUpdateSubscription, useDeleteSubscription, useTriggerSubscription,
  useListOffers, getListOffersQueryKey,
} from "@workspace/api-client-react";

const schema = z.object({
  buyerEmail: z.string().email("Enter a valid email"),
  offerId: z.coerce.number().min(1, "Select an offer"),
  targetUrl: z.string().min(1, "Target URL or username required"),
  quantity: z.coerce.number().min(1),
  frequency: z.string().default("daily"),
  triggerMode: z.string().default("scheduled"),
});
type FormData = z.infer<typeof schema>;

const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-500/15 text-green-400 border-green-500/20",
  paused: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  cancelled: "bg-red-500/15 text-red-400 border-red-500/20",
};

const TRIGGER_LABELS: Record<string, string> = {
  scheduled: "Scheduled",
  new_post: "New Post",
};

export default function AdminSubscriptions() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const qc = useQueryClient();
  const { toast } = useToast();

  const params = statusFilter !== "all" ? { status: statusFilter } : {};
  const { data, isLoading } = useListSubscriptions(params, { query: { queryKey: getListSubscriptionsQueryKey(params) } });
  const { data: offers } = useListOffers({}, { query: { queryKey: getListOffersQueryKey({}) } });

  const create = useCreateSubscription({
    mutation: {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getListSubscriptionsQueryKey() }); setDialogOpen(false); toast({ title: "Subscription created" }); },
    },
  });
  const update = useUpdateSubscription({
    mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListSubscriptionsQueryKey() }); toast({ title: "Subscription updated" }); } },
  });
  const del = useDeleteSubscription({
    mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListSubscriptionsQueryKey() }); toast({ title: "Subscription deleted" }); } },
  });
  const trigger = useTriggerSubscription({
    mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListSubscriptionsQueryKey() }); toast({ title: "Subscription triggered — new order created" }); } },
  });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { buyerEmail: "", offerId: 0, targetUrl: "", quantity: 100, frequency: "daily", triggerMode: "scheduled" },
  });

  function onSubmit(data: FormData) {
    create.mutate({ data });
  }

  const subscriptions = data?.subscriptions ?? [];

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Recurring Orders</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Auto-repeat orders on a schedule or per new post</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[120px] h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="paused">Paused</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" className="gap-1.5 text-xs" onClick={() => { form.reset(); setDialogOpen(true); }}>
            <Plus className="w-3.5 h-3.5" /> New Subscription
          </Button>
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Active", value: (data?.subscriptions ?? []).filter(s => s.status === "active").length, color: "text-green-400" },
          { label: "Paused", value: (data?.subscriptions ?? []).filter(s => s.status === "paused").length, color: "text-yellow-400" },
          { label: "Total Runs", value: (data?.subscriptions ?? []).reduce((a, s) => a + s.totalRuns, 0), color: "text-primary" },
        ].map(stat => (
          <div key={stat.label} className="rounded-xl border border-white/5 bg-card p-4">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-card/50">
              <tr className="text-xs text-muted-foreground border-b border-white/5">
                <th className="text-left px-4 py-3 font-medium">Buyer</th>
                <th className="text-left px-4 py-3 font-medium">Target / URL</th>
                <th className="text-left px-4 py-3 font-medium">Mode</th>
                <th className="text-left px-4 py-3 font-medium">Frequency</th>
                <th className="text-left px-4 py-3 font-medium">Runs</th>
                <th className="text-left px-4 py-3 font-medium">Next Run</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-white/5">
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i}>{[...Array(8)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted/50 rounded animate-pulse" /></td>)}</tr>
                ))
              ) : subscriptions.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center">
                  <Zap className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No recurring orders yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Buyers set these up on the order page</p>
                </td></tr>
              ) : (
                subscriptions.map(sub => (
                  <tr key={sub.id} className="hover:bg-white/2">
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium">{sub.buyerEmail}</p>
                      <p className="text-xs text-muted-foreground">Offer #{sub.offerId}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground max-w-[160px] truncate">{sub.targetUrl}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                        {TRIGGER_LABELS[sub.triggerMode] ?? sub.triggerMode}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs capitalize">{sub.frequency}</td>
                    <td className="px-4 py-3 text-xs font-mono">{sub.totalRuns}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {sub.nextRunAt ? new Date(sub.nextRunAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[sub.status] ?? ""}`}>
                        {sub.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-green-400 hover:text-green-300"
                          title="Trigger now"
                          disabled={sub.status !== "active"}
                          onClick={() => trigger.mutate({ id: sub.id })}>
                          <Play className="w-3 h-3" />
                        </Button>
                        {sub.status === "active" ? (
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Pause"
                            onClick={() => update.mutate({ id: sub.id, data: { status: "paused" } })}>
                            <Pause className="w-3 h-3" />
                          </Button>
                        ) : sub.status === "paused" ? (
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Resume"
                            onClick={() => update.mutate({ id: sub.id, data: { status: "active" } })}>
                            <RefreshCw className="w-3 h-3" />
                          </Button>
                        ) : null}
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                          onClick={() => del.mutate({ id: sub.id })}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="text-sm">Create Recurring Order</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="buyerEmail" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Buyer Email</FormLabel><FormControl><Input {...field} placeholder="buyer@example.com" /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-3">
                <FormField control={form.control} name="offerId" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Offer / Package</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value?.toString()}>
                      <FormControl><SelectTrigger className="text-xs"><SelectValue placeholder="Select offer" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {(offers ?? []).map(o => <SelectItem key={o.id} value={o.id.toString()}>{o.title}</SelectItem>)}
                      </SelectContent>
                    </Select><FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="quantity" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Quantity per Run</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="targetUrl" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Target URL / Username / Post Link</FormLabel>
                  <FormControl><Input {...field} placeholder="https://instagram.com/p/... or @username" /></FormControl>
                  <p className="text-xs text-muted-foreground">For "new post" mode, enter the account username. For scheduled, enter the post URL.</p>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-3">
                <FormField control={form.control} name="triggerMode" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Trigger Mode</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger className="text-xs"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="scheduled">Scheduled (daily/weekly/monthly)</SelectItem>
                        <SelectItem value="new_post">On New Post Upload</SelectItem>
                      </SelectContent>
                    </Select><FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="frequency" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Frequency</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger className="text-xs"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select><FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit" size="sm" disabled={create.isPending}>Create</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
