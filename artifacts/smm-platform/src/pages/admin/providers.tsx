import { useState } from "react";
import { useListProviders, getListProvidersQueryKey, useCreateProvider, useUpdateProvider, useDeleteProvider } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Circle } from "lucide-react";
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

export default function AdminProviders() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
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

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">SMM Providers</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{providers?.length ?? 0} providers configured</p>
        </div>
        <Button size="sm" className="gap-1.5 text-xs" onClick={openCreate} data-testid="button-create-provider">
          <Plus className="w-3.5 h-3.5" /> Add Provider
        </Button>
      </div>

      <div className="rounded-xl border border-white/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/50">
            <tr className="text-xs text-muted-foreground border-b border-white/5">
              <th className="text-left px-4 py-3 font-medium">Name</th>
              <th className="text-left px-4 py-3 font-medium">API URL</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-white/5">
            {isLoading ? (
              [...Array(3)].map((_, i) => <tr key={i}>{[...Array(4)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted/50 rounded animate-pulse" /></td>)}</tr>)
            ) : (providers ?? []).length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-sm text-muted-foreground">No providers configured</td></tr>
            ) : (
              (providers ?? []).map(p => (
                <tr key={p.id} className="hover:bg-white/2" data-testid={`row-provider-${p.id}`}>
                  <td className="px-4 py-3 font-medium text-sm">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground truncate max-w-[200px]">{p.apiUrl}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Circle className={`w-2 h-2 fill-current ${p.isActive ? "text-green-400" : "text-muted-foreground"}`} />
                      <span className="text-xs text-muted-foreground">{p.isActive ? "Active" : "Inactive"}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEdit(p)} data-testid={`button-edit-provider-${p.id}`}><Pencil className="w-3 h-3" /></Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => del.mutate({ id: p.id })} data-testid={`button-delete-provider-${p.id}`}><Trash2 className="w-3 h-3" /></Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md bg-card border-white/10">
          <DialogHeader><DialogTitle className="text-sm">{editing ? "Edit Provider" : "Add Provider"}</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Provider Name</FormLabel><FormControl><Input {...field} placeholder="SMMKings API" data-testid="input-name" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="apiUrl" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">API URL</FormLabel><FormControl><Input {...field} placeholder="https://smmkings.com/api/v2" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="apiKey" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">API Key {editing ? "(leave blank to keep)" : ""}</FormLabel><FormControl><Input type="password" {...field} placeholder="••••••••" data-testid="input-api-key" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="isActive" render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-active" /></FormControl>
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
