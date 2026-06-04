import { useState } from "react";
import {
  useListCategories, getListCategoriesQueryKey,
  useCreateCategory, useUpdateCategory, useDeleteCategory,
  useListPlatforms, getListPlatformsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  name: z.string().min(1, "Name required"),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, "Lowercase, numbers, hyphens only"),
  platformId: z.coerce.number().min(1, "Select a platform"),
});
type FormData = z.infer<typeof schema>;

export default function AdminCategories() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: categories, isLoading } = useListCategories({}, { query: { queryKey: getListCategoriesQueryKey({}) } });
  const { data: platforms } = useListPlatforms({ query: { queryKey: getListPlatformsQueryKey() } });
  const create = useCreateCategory({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListCategoriesQueryKey() }); setDialogOpen(false); toast({ title: "Category created" }); } } });
  const update = useUpdateCategory({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListCategoriesQueryKey() }); setDialogOpen(false); toast({ title: "Category updated" }); } } });
  const del = useDeleteCategory({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListCategoriesQueryKey() }); toast({ title: "Category deleted" }); } } });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "", platformId: 0 },
  });

  function openCreate() { setEditing(null); form.reset({ name: "", slug: "", platformId: 0 }); setDialogOpen(true); }
  function openEdit(c: any) { setEditing(c); form.reset({ name: c.name, slug: c.slug, platformId: c.platformId }); setDialogOpen(true); }

  function onSubmit(data: FormData) {
    if (editing) { update.mutate({ id: editing.id, data }); }
    else { create.mutate({ data }); }
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Categories</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{categories?.length ?? 0} categories</p>
        </div>
        <Button size="sm" className="gap-1.5 text-xs" onClick={openCreate} data-testid="button-create-category">
          <Plus className="w-3.5 h-3.5" /> Add Category
        </Button>
      </div>

      <div className="rounded-xl border border-white/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/50">
            <tr className="text-xs text-muted-foreground border-b border-white/5">
              <th className="text-left px-4 py-3 font-medium">Name</th>
              <th className="text-left px-4 py-3 font-medium">Slug</th>
              <th className="text-left px-4 py-3 font-medium">Platform</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-white/5">
            {isLoading ? (
              [...Array(4)].map((_, i) => <tr key={i}>{[...Array(4)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted/50 rounded animate-pulse" /></td>)}</tr>)
            ) : (categories ?? []).length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-sm text-muted-foreground">No categories yet</td></tr>
            ) : (
              (categories ?? []).map(c => (
                <tr key={c.id} className="hover:bg-white/2" data-testid={`row-category-${c.id}`}>
                  <td className="px-4 py-3 font-medium text-sm">{c.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{c.slug}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{c.platform?.displayName ?? c.platformId}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEdit(c)} data-testid={`button-edit-category-${c.id}`}><Pencil className="w-3 h-3" /></Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => del.mutate({ id: c.id })} data-testid={`button-delete-category-${c.id}`}><Trash2 className="w-3 h-3" /></Button>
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
          <DialogHeader><DialogTitle className="text-sm">{editing ? "Edit Category" : "Add Category"}</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Name</FormLabel><FormControl><Input {...field} placeholder="Followers" data-testid="input-name" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="slug" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Slug</FormLabel><FormControl><Input {...field} placeholder="followers" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="platformId" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Platform</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value?.toString()}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select platform" /></SelectTrigger></FormControl>
                    <SelectContent>{(platforms ?? []).map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.displayName}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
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
