import { useState } from "react";
import {
  useListOffers, getListOffersQueryKey,
  useCreateOffer, useUpdateOffer, useDeleteOffer,
  useListCategories, getListCategoriesQueryKey,
  useListProviders, getListProvidersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const schema = z.object({
  title: z.string().min(2, "Title required"),
  categoryId: z.coerce.number().min(1, "Select a category"),
  providerId: z.coerce.number().optional(),
  providerServiceId: z.string().optional(),
  description: z.string().optional(),
  minQuantity: z.coerce.number().min(1),
  maxQuantity: z.coerce.number().min(1),
  retailPricePerK: z.coerce.number().min(0.0001, "Price required"),
  wholesalePricePerK: z.coerce.number().optional(),
  featuresJson: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function AdminOffers() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<any>(null);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: offers, isLoading } = useListOffers({}, { query: { queryKey: getListOffersQueryKey({}) } });
  const { data: categories } = useListCategories({}, { query: { queryKey: getListCategoriesQueryKey({}) } });
  const { data: providers } = useListProviders({ query: { queryKey: getListProvidersQueryKey() } });

  const createOffer = useCreateOffer({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListOffersQueryKey() }); setDialogOpen(false); toast({ title: "Offer created" }); } } });
  const updateOffer = useUpdateOffer({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListOffersQueryKey() }); setDialogOpen(false); toast({ title: "Offer updated" }); } } });
  const deleteOffer = useDeleteOffer({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListOffersQueryKey() }); toast({ title: "Offer deleted" }); } } });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", categoryId: 0, minQuantity: 100, maxQuantity: 100000, retailPricePerK: 0 },
  });

  function openCreate() {
    setEditingOffer(null);
    form.reset({ title: "", categoryId: 0, minQuantity: 100, maxQuantity: 100000, retailPricePerK: 0 });
    setDialogOpen(true);
  }

  function openEdit(offer: any) {
    setEditingOffer(offer);
    form.reset({
      title: offer.title,
      categoryId: offer.categoryId,
      providerId: offer.providerId ?? undefined,
      providerServiceId: offer.providerServiceId ?? "",
      description: offer.description ?? "",
      minQuantity: offer.minQuantity,
      maxQuantity: offer.maxQuantity,
      retailPricePerK: Number(offer.retailPricePerK),
      wholesalePricePerK: offer.wholesalePricePerK ? Number(offer.wholesalePricePerK) : undefined,
      featuresJson: offer.featuresJson ?? "",
    });
    setDialogOpen(true);
  }

  function onSubmit(data: FormData) {
    const payload = { ...data, providerId: data.providerId || null, providerServiceId: data.providerServiceId || null, description: data.description || null, wholesalePricePerK: data.wholesalePricePerK || null, featuresJson: data.featuresJson || null };
    if (editingOffer) {
      updateOffer.mutate({ id: editingOffer.id, data: payload });
    } else {
      createOffer.mutate({ data: payload });
    }
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Offers</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{offers?.length ?? 0} active packages</p>
        </div>
        <Button size="sm" className="gap-1.5 text-xs" onClick={openCreate} data-testid="button-create-offer">
          <Plus className="w-3.5 h-3.5" /> Add Offer
        </Button>
      </div>

      <div className="rounded-xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-card/50">
              <tr className="text-xs text-muted-foreground border-b border-white/5">
                <th className="text-left px-4 py-3 font-medium">Title</th>
                <th className="text-left px-4 py-3 font-medium">Category</th>
                <th className="text-left px-4 py-3 font-medium">Provider</th>
                <th className="text-left px-4 py-3 font-medium">Retail/K</th>
                <th className="text-left px-4 py-3 font-medium">Range</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-white/5">
              {isLoading ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i}>{[...Array(6)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted/50 rounded animate-pulse" /></td>)}</tr>
                ))
              ) : (offers ?? []).length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">No offers yet</td></tr>
              ) : (
                (offers ?? []).map((offer) => (
                  <tr key={offer.id} className="hover:bg-white/2" data-testid={`row-offer-${offer.id}`}>
                    <td className="px-4 py-3 font-medium text-xs max-w-[180px] truncate">{offer.title}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{offer.categoryId}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{offer.providerId ?? "—"}</td>
                    <td className="px-4 py-3 text-xs font-mono">${Number(offer.retailPricePerK).toFixed(4)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{offer.minQuantity.toLocaleString()}–{offer.maxQuantity.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEdit(offer)} data-testid={`button-edit-offer-${offer.id}`}>
                          <Pencil className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => deleteOffer.mutate({ id: offer.id })} data-testid={`button-delete-offer-${offer.id}`}>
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
            <DialogTitle className="text-sm">{editingOffer ? "Edit Offer" : "Create Offer"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Title</FormLabel><FormControl><Input {...field} data-testid="input-title" /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-3">
                <FormField control={form.control} name="categoryId" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Category</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value?.toString()}>
                      <FormControl><SelectTrigger className="text-xs"><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {(categories ?? []).map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="providerId" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Provider</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value?.toString()}>
                      <FormControl><SelectTrigger className="text-xs"><SelectValue placeholder="None" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {(providers ?? []).map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField control={form.control} name="minQuantity" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Min Quantity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="maxQuantity" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Max Quantity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField control={form.control} name="retailPricePerK" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Retail Price/K ($)</FormLabel><FormControl><Input type="number" step="0.0001" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="wholesalePricePerK" render={({ field }) => (
                  <FormItem><FormLabel className="text-xs">Wholesale/K ($)</FormLabel><FormControl><Input type="number" step="0.0001" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="providerServiceId" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Provider Service ID</FormLabel><FormControl><Input {...field} placeholder="e.g. 1234" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Description</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit" size="sm" disabled={createOffer.isPending || updateOffer.isPending}>
                  {editingOffer ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
