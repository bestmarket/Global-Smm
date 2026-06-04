import { useState } from "react";
import { useListPlatforms, getListPlatformsQueryKey, useCreatePlatform, useUpdatePlatform, useDeletePlatform } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, hyphens only"),
  displayName: z.string().min(1, "Display name required"),
  iconSvgPath: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function AdminPlatforms() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlatform, setEditingPlatform] = useState<any>(null);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: platforms, isLoading } = useListPlatforms({ query: { queryKey: getListPlatformsQueryKey() } });
  const create = useCreatePlatform({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListPlatformsQueryKey() }); setDialogOpen(false); toast({ title: "Platform created" }); } } });
  const update = useUpdatePlatform({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListPlatformsQueryKey() }); setDialogOpen(false); toast({ title: "Platform updated" }); } } });
  const del = useDeletePlatform({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListPlatformsQueryKey() }); toast({ title: "Platform deleted" }); } } });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { slug: "", displayName: "", iconSvgPath: "" },
  });

  function openCreate() {
    setEditingPlatform(null);
    form.reset({ slug: "", displayName: "", iconSvgPath: "" });
    setDialogOpen(true);
  }

  function openEdit(p: any) {
    setEditingPlatform(p);
    form.reset({ slug: p.slug, displayName: p.displayName, iconSvgPath: p.iconSvgPath ?? "" });
    setDialogOpen(true);
  }

  function onSubmit(data: FormData) {
    const payload = { ...data, iconSvgPath: data.iconSvgPath || null };
    if (editingPlatform) {
      update.mutate({ id: editingPlatform.id, data: payload });
    } else {
      create.mutate({ data: payload });
    }
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Platforms</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{platforms?.length ?? 0} platforms</p>
        </div>
        <Button size="sm" className="gap-1.5 text-xs" onClick={openCreate} data-testid="button-create-platform">
          <Plus className="w-3.5 h-3.5" /> Add Platform
        </Button>
      </div>

      <div className="rounded-xl border border-white/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/50">
            <tr className="text-xs text-muted-foreground border-b border-white/5">
              <th className="text-left px-4 py-3 font-medium">Display Name</th>
              <th className="text-left px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-white/5">
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}>{[...Array(3)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted/50 rounded animate-pulse" /></td>)}</tr>
              ))
            ) : (platforms ?? []).length === 0 ? (
              <tr><td colSpan={3} className="px-4 py-10 text-center text-sm text-muted-foreground">No platforms yet</td></tr>
            ) : (
              (platforms ?? []).map((p) => (
                <tr key={p.id} className="hover:bg-white/2" data-testid={`row-platform-${p.id}`}>
                  <td className="px-4 py-3 font-medium text-sm">{p.displayName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.slug}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEdit(p)} data-testid={`button-edit-platform-${p.id}`}>
                        <Pencil className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => del.mutate({ id: p.id })} data-testid={`button-delete-platform-${p.id}`}>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="text-sm">{editingPlatform ? "Edit Platform" : "Add Platform"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="displayName" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Display Name</FormLabel><FormControl><Input {...field} placeholder="Instagram" data-testid="input-display-name" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="slug" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Slug</FormLabel><FormControl><Input {...field} placeholder="instagram" data-testid="input-slug" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="iconSvgPath" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Icon SVG Path (optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit" size="sm">{editingPlatform ? "Update" : "Create"}</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
