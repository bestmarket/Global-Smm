import { useState } from "react";
import { useListGateways, getListGatewaysQueryKey, useCreateGateway, useUpdateGateway } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, CheckCircle2, XCircle, Key } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

const schema = z.object({
  gatewayName: z.string().min(1, "Gateway name required"),
  publicKey: z.string().optional(),
  secretKey: z.string().optional(),
  webhookSecret: z.string().optional(),
  isEnabled: z.boolean().default(false),
});
type FormData = z.infer<typeof schema>;

const GATEWAY_INFO: Record<string, { label: string; color: string }> = {
  paddle: { label: "Paddle / Dodo", color: "bg-blue-500/10 text-blue-400" },
  paystack: { label: "Paystack", color: "bg-green-500/10 text-green-400" },
  flutterwave: { label: "Flutterwave", color: "bg-orange-500/10 text-orange-400" },
  nowpayments: { label: "NOWPayments", color: "bg-purple-500/10 text-purple-400" },
};

export default function AdminGateways() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: gateways, isLoading } = useListGateways({ query: { queryKey: getListGatewaysQueryKey() } });
  const create = useCreateGateway({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListGatewaysQueryKey() }); setDialogOpen(false); toast({ title: "Gateway saved" }); } } });
  const update = useUpdateGateway({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListGatewaysQueryKey() }); setDialogOpen(false); toast({ title: "Gateway updated" }); } } });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { gatewayName: "", publicKey: "", secretKey: "", webhookSecret: "", isEnabled: false },
  });

  function openCreate() { setEditing(null); form.reset({ gatewayName: "", publicKey: "", secretKey: "", webhookSecret: "", isEnabled: false }); setDialogOpen(true); }
  function openEdit(g: any) { setEditing(g); form.reset({ gatewayName: g.gatewayName, publicKey: "", secretKey: "", webhookSecret: "", isEnabled: g.isEnabled }); setDialogOpen(true); }

  function onSubmit(data: FormData) {
    const payload = { ...data, publicKey: data.publicKey || undefined, secretKey: data.secretKey || undefined, webhookSecret: data.webhookSecret || undefined };
    if (editing) { update.mutate({ id: editing.id, data: payload }); }
    else { create.mutate({ data: payload }); }
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Payment Gateways</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Configure API keys for each payment processor</p>
        </div>
        <Button size="sm" className="gap-1.5 text-xs" onClick={openCreate} data-testid="button-add-gateway">
          <Plus className="w-3.5 h-3.5" /> Add Gateway
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 rounded-xl bg-card animate-pulse border border-white/5" />)}
        </div>
      ) : (gateways ?? []).length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">
          <Key className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <p>No gateways configured yet.</p>
          <p className="text-xs mt-1">Add Paddle, Paystack, Flutterwave, or NOWPayments to accept payments.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(gateways ?? []).map(g => {
            const info = GATEWAY_INFO[g.gatewayName] ?? { label: g.gatewayName, color: "bg-primary/10 text-primary" };
            return (
              <div key={g.id} className="p-5 rounded-xl border border-white/5 bg-card" data-testid={`card-gateway-${g.id}`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <Badge className={`text-xs border-0 mb-1 ${info.color}`}>{info.label}</Badge>
                    <div className="flex items-center gap-1.5 mt-1">
                      {g.isEnabled ? (
                        <><CheckCircle2 className="w-3.5 h-3.5 text-green-400" /><span className="text-xs text-green-400">Enabled</span></>
                      ) : (
                        <><XCircle className="w-3.5 h-3.5 text-muted-foreground" /><span className="text-xs text-muted-foreground">Disabled</span></>
                      )}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEdit(g)} data-testid={`button-edit-gateway-${g.id}`}>
                    <Pencil className="w-3 h-3" />
                  </Button>
                </div>
                <div className="space-y-1.5">
                  {[
                    { label: "Public Key", has: g.hasPublicKey },
                    { label: "Secret Key", has: g.hasSecretKey },
                    { label: "Webhook Secret", has: g.hasWebhookSecret },
                  ].map(({ label, has }) => (
                    <div key={label} className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${has ? "bg-green-400" : "bg-muted-foreground/30"}`} />
                      <span className="text-xs text-muted-foreground">{label}</span>
                      <span className="text-xs text-muted-foreground ml-auto">{has ? "••••••••" : "Not set"}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md bg-card border-white/10">
          <DialogHeader><DialogTitle className="text-sm">{editing ? `Edit ${editing.gatewayName}` : "Configure Gateway"}</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="gatewayName" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Gateway Name</FormLabel>
                  <FormControl><Input {...field} placeholder="paystack" disabled={!!editing} data-testid="input-gateway-name" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="publicKey" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Public Key {editing ? "(leave blank to keep)" : ""}</FormLabel>
                  <FormControl><Input type="password" {...field} placeholder="pk_••••••••" data-testid="input-public-key" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="secretKey" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Secret Key {editing ? "(leave blank to keep)" : ""}</FormLabel>
                  <FormControl><Input type="password" {...field} placeholder="sk_••••••••" data-testid="input-secret-key" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="webhookSecret" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Webhook Secret {editing ? "(leave blank to keep)" : ""}</FormLabel>
                  <FormControl><Input type="password" {...field} placeholder="whsec_••••••••" data-testid="input-webhook-secret" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="isEnabled" render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-enabled" /></FormControl>
                  <FormLabel className="text-xs !mt-0">Enable this gateway</FormLabel>
                </FormItem>
              )} />
              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit" size="sm">{editing ? "Update" : "Save"}</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
