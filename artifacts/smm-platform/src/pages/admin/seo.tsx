import { useState } from "react";
import {
  useListSeoPages, getListSeoPagesQueryKey,
  useCreateSeoPage, useUpdateSeoPage, useDeleteSeoPage, useGetSeoPage, getGetSeoPageQueryKey,
  useListPlatforms, getListPlatformsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9/-]+$/, "Lowercase, numbers, hyphens, slashes only"),
  metaTitle: z.string().min(1, "Meta title required"),
  metaDescription: z.string().min(1, "Meta description required"),
  metaKeywords: z.string().optional(),
  h1Title: z.string().min(1, "H1 title required"),
  contentBody: z.string().optional(),
  countryTarget: z.string().optional(),
  platformId: z.coerce.number().optional(),
});
type FormData = z.infer<typeof schema>;

export default function AdminSeo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: pages, isLoading } = useListSeoPages({}, { query: { queryKey: getListSeoPagesQueryKey({}) } });
  const { data: platforms } = useListPlatforms({ query: { queryKey: getListPlatformsQueryKey() } });
  const create = useCreateSeoPage({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListSeoPagesQueryKey() }); setDialogOpen(false); toast({ title: "SEO page created" }); } } });
  const update = useUpdateSeoPage({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListSeoPagesQueryKey() }); setDialogOpen(false); toast({ title: "SEO page updated" }); } } });
  const del = useDeleteSeoPage({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListSeoPagesQueryKey() }); toast({ title: "SEO page deleted" }); } } });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { slug: "", metaTitle: "", metaDescription: "", h1Title: "", metaKeywords: "", contentBody: "", countryTarget: "", platformId: undefined },
  });

  function openCreate() { setEditing(null); form.reset({ slug: "", metaTitle: "", metaDescription: "", h1Title: "" }); setDialogOpen(true); }
  function openEdit(p: any) {
    setEditing(p);
    form.reset({
      slug: p.slug, metaTitle: p.metaTitle, metaDescription: p.metaDescription,
      h1Title: p.h1Title, metaKeywords: p.metaKeywords ?? "", contentBody: p.contentBody ?? "",
      countryTarget: p.countryTarget ?? "", platformId: p.platformId ?? undefined,
    });
    setDialogOpen(true);
  }

  function onSubmit(data: FormData) {
    const payload = { ...data, metaKeywords: data.metaKeywords || null, contentBody: data.contentBody || null, countryTarget: data.countryTarget || null, platformId: data.platformId || null };
    if (editing) { update.mutate({ id: editing.id, data: payload }); }
    else { create.mutate({ data: payload }); }
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">SEO Pages</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{pages?.length ?? 0} pages indexed</p>
        </div>
        <Button size="sm" className="gap-1.5 text-xs" onClick={openCreate} data-testid="button-create-seo">
          <Plus className="w-3.5 h-3.5" /> Add Page
        </Button>
      </div>

      <div className="rounded-xl border border-white/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/50">
            <tr className="text-xs text-muted-foreground border-b border-white/5">
              <th className="text-left px-4 py-3 font-medium">Slug</th>
              <th className="text-left px-4 py-3 font-medium">Meta Title</th>
              <th className="text-left px-4 py-3 font-medium">Platform</th>
              <th className="text-left px-4 py-3 font-medium">Country</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-white/5">
            {isLoading ? (
              [...Array(4)].map((_, i) => <tr key={i}>{[...Array(5)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted/50 rounded animate-pulse" /></td>)}</tr>)
            ) : (pages ?? []).length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                <Globe className="w-7 h-7 mx-auto mb-2 opacity-30" />No SEO pages yet
              </td></tr>
            ) : (
              (pages ?? []).map(p => (
                <tr key={p.id} className="hover:bg-white/2" data-testid={`row-seo-${p.id}`}>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.slug}</td>
                  <td className="px-4 py-3 text-xs truncate max-w-[200px]">{p.metaTitle}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{p.platformId ?? "—"}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{p.countryTarget ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEdit(p)} data-testid={`button-edit-seo-${p.id}`}><Pencil className="w-3 h-3" /></Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => del.mutate({ id: p.id })} data-testid={`button-delete-seo-${p.id}`}><Trash2 className="w-3 h-3" /></Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg bg-card border-white/10 max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-sm">{editing ? "Edit SEO Page" : "Create SEO Page"}</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="slug" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Slug</FormLabel><FormControl><Input {...field} placeholder="buy-instagram-followers" data-testid="input-slug" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="metaTitle" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Meta Title</FormLabel><FormControl><Input {...field} data-testid="input-meta-title" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="metaDescription" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Meta Description</FormLabel><FormControl><Textarea {...field} className="min-h-[80px] resize-none" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="h1Title" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">H1 Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="metaKeywords" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Keywords (comma-separated)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-3">
                <FormField control={form.control} name="platformId" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Platform (optional)</FormLabel>
                    <Select onValueChange={v => field.onChange(v === "none" ? undefined : v)} value={field.value?.toString()}>
                      <FormControl><SelectTrigger className="text-xs"><SelectValue placeholder="None" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {(platforms ?? []).map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.displayName}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="countryTarget" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Country Target</FormLabel><FormControl><Input {...field} placeholder="US, NG, GB..." /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="contentBody" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Content Body (HTML/Markdown)</FormLabel><FormControl><Textarea {...field} className="min-h-[120px] resize-none font-mono text-xs" /></FormControl><FormMessage /></FormItem>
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
