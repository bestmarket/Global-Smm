import { useState } from "react";
import { useListProviders, getListProvidersQueryKey, useCreateProvider, useUpdateProvider, useDeleteProvider } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Circle, Zap, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";

const schema = z.object({
  name: z.string().min(1, "Name required"),
  apiUrl: z.string().url("Enter a valid URL"),
  apiKey: z.string().optional(),
  isActive: z.boolean().default(true),
});
type FormData = z.infer<typeof schema>;

type TestResult = { ok: boolean; latencyMs: number; message: string; balance?: string | null; currency?: string | null };

export default function AdminProviders() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [testResults, setTestResults] = useState<Record<number, TestResult | "loading">>({});
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: providers, isLoading } = useListProviders({ query: { queryKey: getListProvidersQueryKey() } });
  const create = useCreateProvider({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListProvidersQueryKey() }); setDialogOpen(false); toast({ title: "Provider created" }); } } });
  const update = useUpdateProvider({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListProvidersQueryKey() }); setDialogOpen(false); toast({ title: "Provider updated" }); } } });
  const del = useDeleteProvider({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListProvidersQueryKey() }); toast({ title: "Provider deleted" }); } } });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", apiUrl: "", apiKey: "", isActive: true },
  });

  function openCreate() { setEditing(null); form.reset({ name: "", apiUrl: "", apiKey: "", isActive: true }); setDialogOpen(true); }
  function openEdit(p: any) { setEditing(p); form.reset({ name: p.name, apiUrl: p.apiUrl, apiKey: "", isActive: p.isActive }); setDialogOpen(true); }

  function onSubmit(data: FormData) {
    const payload = { ...data, apiKey: data.apiKey || null };
    if (editing) { update.mutate({ id: editing.id, data: payload }); }
    else { create.mutate({ data: payload }); }
  }

  async function testConnection(id: number) {
    setTestResults(prev => ({ ...prev, [id]: "loading" }));
    try {
      const res = await fetch(`/api/providers/${id}/test`, { method: "POST", credentials: "include" });
      const data: TestResult = await res.json();
      setTestResults(prev => ({ ...prev, [id]: data }));
    } catch (err) {
      setTestResults(prev => ({ ...prev, [id]: { ok: false, latencyMs: 0, message: "Request failed" } }));
    }
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">API Providers</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{providers?.length ?? 0} SMM API providers configured</p>
        </div>
        <Button size="sm" className="gap-1.5 text-xs" onClick={openCreate}>
          <Plus className="w-3.5 h-3.5" /> Add Provider
        </Button>
      </div>

      {/* Provider cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {isLoading ? (
          [...Array(2)].map((_, i) => <div key={i} className="h-32 rounded-xl bg-card border border-white/5 animate-pulse" />)
        ) : (providers ?? []).length === 0 ? (
          <div className="col-span-2 rounded-xl border border-white/5 bg-card p-10 text-center">
            <Zap className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No providers configured</p>
          </div>
        ) : (
          (providers ?? []).map(p => {
            const result = testResults[p.id];
            return (
              <div key={p.id} className="rounded-xl border border-white/5 bg-card p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{p.name}</p>
                      <p className="font-mono text-xs text-muted-foreground truncate max-w-[200px]">{p.apiUrl}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Circle className={`w-2 h-2 fill-current ${p.isActive ? "text-green-400" : "text-muted-foreground"}`} />
                    <span className="text-xs text-muted-foreground">{p.isActive ? "Active" : "Inactive"}</span>
                  </div>
                </div>

                {/* Test result */}
                {result && result !== "loading" && (
                  <div className={`rounded-lg px-3 py-2 text-xs flex items-center gap-2 ${result.ok ? "bg-green-500/10 border border-green-500/20 text-green-400" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
                    {result.ok
                      ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      : <XCircle className="w-3.5 h-3.5 shrink-0" />
                    }
                    <span className="flex-1">{result.message}</span>
                    <span className="text-muted-foreground font-mono">{result.latencyMs}ms</span>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs h-7"
                    disabled={result === "loading"}
                    onClick={() => testConnection(p.id)}
                  >
                    {result === "loading"
                      ? <Loader2 className="w-3 h-3 animate-spin" />
                      : <Zap className="w-3 h-3 text-primary" />
                    }
                    Test Connection
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 ml-auto" onClick={() => openEdit(p)}>
                    <Pencil className="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => del.mutate({ id: p.id })}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Info card */}
      <div className="rounded-xl border border-white/5 bg-card/50 p-4">
        <p className="text-xs font-medium mb-2">How provider API keys work</p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Each offer can be linked to a provider + service ID in the <strong className="text-foreground">Offers</strong> section. When an order is placed, the cron runner calls the provider API to submit the order automatically using the standard SMM panel format (<code className="font-mono text-primary">action=add&service=ID&link=URL&quantity=N</code>).
        </p>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md bg-card border-white/10">
          <DialogHeader><DialogTitle className="text-sm">{editing ? "Edit Provider" : "Add Provider"}</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Provider Name</FormLabel><FormControl><Input {...field} placeholder="SMMKings, PanelKings, etc." /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="apiUrl" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">API URL</FormLabel><FormControl><Input {...field} placeholder="https://smmkings.com/api/v2" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="apiKey" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">API Key {editing ? "(leave blank to keep existing)" : ""}</FormLabel><FormControl><Input type="password" {...field} placeholder="••••••••" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="isActive" render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <FormLabel className="text-xs !mt-0">Active</FormLabel>
                </FormItem>
              )} />
              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit" size="sm">{editing ? "Update" : "Create"}</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
