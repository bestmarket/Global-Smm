import { useState, useMemo } from "react";
import {
  useListProviders, getListProvidersQueryKey,
  useCreateProvider, useUpdateProvider, useDeleteProvider,
  useListCategories, getListCategoriesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Plus, Pencil, Trash2, Circle, Zap, CheckCircle2, XCircle,
  Loader2, Download, Search, ChevronDown, X, TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";

/* ─── Types ─── */
interface ProviderService {
  serviceId: string;
  name: string;
  category: string;
  type: string;
  min: number;
  max: number;
  rate: number; // wholesale per 1K
}

interface RowState {
  selected: boolean;
  markupPct: number;       // per-row markup (starts = global)
  retailPrice: number;     // calculated or manually overridden
  manualRetail: boolean;   // true if user typed a custom retail price
  categoryId: number;      // our internal category
}

/* ─── Provider form schema ─── */
const schema = z.object({
  name: z.string().min(1, "Name required"),
  apiUrl: z.string().url("Enter a valid URL"),
  apiKey: z.string().optional(),
  isActive: z.boolean().default(true),
});
type FormData = z.infer<typeof schema>;

type TestResult = { ok: boolean; latencyMs: number; message: string; balance?: string | null };

/* ══════════════════════════════════════════════
   Import Services Dialog
══════════════════════════════════════════════ */
function ImportDialog({
  open, onClose, providerId, providerName,
}: { open: boolean; onClose: () => void; providerId: number; providerName: string }) {
  const { toast } = useToast();
  const { data: categories } = useListCategories({}, { query: { queryKey: getListCategoriesQueryKey({}) } });

  const [step, setStep] = useState<"idle" | "loading" | "configure" | "importing" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [services, setServices] = useState<ProviderService[]>([]);
  const [rows, setRows] = useState<Record<string, RowState>>({});

  // Global controls
  const [globalMarkup, setGlobalMarkup] = useState(50); // 50% default
  const [globalCategoryId, setGlobalCategoryId] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [importResult, setImportResult] = useState<{ created: number; total: number } | null>(null);

  const filteredServices = useMemo(() =>
    services.filter(s =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.serviceId.includes(searchQuery)
    ), [services, searchQuery]);

  const selectedCount = Object.values(rows).filter(r => r.selected).length;

  /* Apply global markup to all non-manual rows */
  function applyGlobalMarkup(pct: number) {
    setGlobalMarkup(pct);
    setRows(prev => {
      const next = { ...prev };
      for (const [id, row] of Object.entries(next)) {
        if (!row.manualRetail) {
          const svc = services.find(s => s.serviceId === id);
          if (svc) {
            next[id] = { ...row, markupPct: pct, retailPrice: parseFloat((svc.rate * (1 + pct / 100)).toFixed(4)) };
          }
        }
      }
      return next;
    });
  }

  /* Apply global category to all rows */
  function applyGlobalCategory(catId: number) {
    setGlobalCategoryId(catId);
    setRows(prev => {
      const next = { ...prev };
      for (const id of Object.keys(next)) next[id] = { ...next[id], categoryId: catId };
      return next;
    });
  }

  function toggleSelectAll(checked: boolean) {
    setRows(prev => {
      const next = { ...prev };
      for (const id of Object.keys(next)) next[id] = { ...next[id], selected: checked };
      return next;
    });
  }

  function toggleRow(id: string) {
    setRows(prev => ({ ...prev, [id]: { ...prev[id], selected: !prev[id].selected } }));
  }

  function updateRowMarkup(id: string, pct: number) {
    const svc = services.find(s => s.serviceId === id);
    if (!svc) return;
    setRows(prev => ({
      ...prev,
      [id]: { ...prev[id], markupPct: pct, retailPrice: parseFloat((svc.rate * (1 + pct / 100)).toFixed(4)), manualRetail: false },
    }));
  }

  function updateRowRetail(id: string, price: number) {
    setRows(prev => ({ ...prev, [id]: { ...prev[id], retailPrice: price, manualRetail: true } }));
  }

  function updateRowCategory(id: string, catId: number) {
    setRows(prev => ({ ...prev, [id]: { ...prev[id], categoryId: catId } }));
  }

  /* Fetch services from provider */
  async function fetchServices() {
    setStep("loading");
    setError(null);
    try {
      const res = await fetch(`/api/providers/${providerId}/services`, { method: "POST", credentials: "include" });
      const data = await res.json();
      if (!res.ok || data.error) { setError(data.error ?? "Failed to fetch services"); setStep("idle"); return; }
      const svcs: ProviderService[] = data.services;
      setServices(svcs);
      // Initialise row state
      const init: Record<string, RowState> = {};
      for (const s of svcs) {
        init[s.serviceId] = {
          selected: false,
          markupPct: globalMarkup,
          retailPrice: parseFloat((s.rate * (1 + globalMarkup / 100)).toFixed(4)),
          manualRetail: false,
          categoryId: globalCategoryId,
        };
      }
      setRows(init);
      setStep("configure");
    } catch (err: any) {
      setError(String(err?.message ?? err));
      setStep("idle");
    }
  }

  /* Import selected services */
  async function importSelected() {
    const selected = services.filter(s => rows[s.serviceId]?.selected);
    if (selected.length === 0) { toast({ title: "Select at least one service" }); return; }

    const missing = selected.filter(s => !rows[s.serviceId]?.categoryId);
    if (missing.length > 0) {
      toast({ title: "All selected services must have a category assigned", variant: "destructive" });
      return;
    }

    setStep("importing");
    try {
      const payload = selected.map(s => ({
        serviceId: s.serviceId,
        name: s.name,
        description: `${s.type} · Provider category: ${s.category}`,
        categoryId: rows[s.serviceId].categoryId,
        min: s.min,
        max: s.max,
        wholesalePricePerK: s.rate,
        retailPricePerK: rows[s.serviceId].retailPrice,
      }));
      const res = await fetch(`/api/providers/${providerId}/import`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ services: payload }),
      });
      const data = await res.json();
      if (!res.ok || data.error) { setError(data.error ?? "Import failed"); setStep("configure"); return; }
      setImportResult(data);
      setStep("done");
      toast({ title: `Imported ${data.created} services as offers` });
    } catch (err: any) {
      setError(String(err?.message ?? err));
      setStep("configure");
    }
  }

  function handleClose() {
    setStep("idle");
    setError(null);
    setServices([]);
    setRows({});
    setSearchQuery("");
    setImportResult(null);
    onClose();
  }

  const cats = categories ?? [];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl bg-card border-white/10 max-h-[90vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle className="text-sm flex items-center gap-2">
            <Download className="w-4 h-4 text-primary" />
            Import Services from {providerName}
          </DialogTitle>
        </DialogHeader>

        {/* ── Done ── */}
        {step === "done" && importResult && (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <CheckCircle2 className="w-12 h-12 text-green-400" />
            <p className="text-lg font-semibold">{importResult.created} offers created</p>
            <p className="text-sm text-muted-foreground">
              All imported offers are now visible in the <strong>Offers</strong> section and linked to <strong>{providerName}</strong>.
            </p>
            <Button onClick={handleClose} className="mt-2">Done</Button>
          </div>
        )}

        {/* ── Idle / Fetch ── */}
        {(step === "idle" || step === "loading") && (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            {step === "loading"
              ? <Loader2 className="w-10 h-10 text-primary animate-spin" />
              : <Download className="w-10 h-10 text-muted-foreground" />
            }
            <div className="text-center">
              <p className="font-medium">{step === "loading" ? "Fetching service list…" : "Ready to import"}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {step === "loading"
                  ? "Calling provider API — this may take a few seconds"
                  : "Fetches the full service catalogue from the provider's API"
                }
              </p>
            </div>
            {error && (
              <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                <XCircle className="w-3.5 h-3.5 shrink-0" />{error}
              </div>
            )}
            {step === "idle" && (
              <Button onClick={fetchServices} className="gap-2">
                <Download className="w-4 h-4" /> Fetch Services from API
              </Button>
            )}
          </div>
        )}

        {/* ── Configure ── */}
        {step === "configure" && (
          <>
            {/* Global controls */}
            <div className="shrink-0 grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-card/50 border border-white/5">
              {/* Markup */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium flex items-center gap-1.5">
                  <TrendingUp className="w-3 h-3 text-primary" />
                  Global Markup %
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number" min={0} max={10000} step={1}
                    value={globalMarkup}
                    onChange={e => applyGlobalMarkup(Number(e.target.value))}
                    className="h-8 text-xs w-24"
                  />
                  <span className="text-xs text-muted-foreground">
                    e.g. $1.00 cost → ${(1 * (1 + globalMarkup / 100)).toFixed(2)} retail
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground">retail = wholesale × (1 + markup%/100)</p>
              </div>

              {/* Default category */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Default Category</label>
                <Select
                  value={globalCategoryId ? String(globalCategoryId) : ""}
                  onValueChange={v => applyGlobalCategory(Number(v))}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Pick category for all" />
                  </SelectTrigger>
                  <SelectContent>
                    {cats.map(c => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.platform?.displayName ? `${c.platform.displayName} › ` : ""}{c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground">Applied to all rows; override per-row below</p>
              </div>

              {/* Stats */}
              <div className="flex items-end gap-3 justify-end">
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">{selectedCount}</p>
                  <p className="text-xs text-muted-foreground">selected of {services.length}</p>
                </div>
                <Button
                  onClick={importSelected}
                  disabled={selectedCount === 0}
                  className="gap-1.5 text-xs"
                >
                  <Download className="w-3 h-3" />
                  Import {selectedCount > 0 ? selectedCount : ""} Selected
                </Button>
              </div>
            </div>

            {error && (
              <div className="shrink-0 flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                <XCircle className="w-3.5 h-3.5 shrink-0" />{error}
              </div>
            )}

            {/* Search + select-all */}
            <div className="shrink-0 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search by name, category or service ID…"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-8 h-8 text-xs"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                    <X className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                <input
                  type="checkbox"
                  id="select-all"
                  className="rounded"
                  checked={filteredServices.length > 0 && filteredServices.every(s => rows[s.serviceId]?.selected)}
                  onChange={e => toggleSelectAll(e.target.checked)}
                />
                <label htmlFor="select-all">Select all ({filteredServices.length})</label>
              </div>
            </div>

            {/* Service table */}
            <div className="flex-1 overflow-auto rounded-xl border border-white/5">
              <table className="w-full text-xs">
                <thead className="bg-card/70 sticky top-0 z-10">
                  <tr className="text-muted-foreground border-b border-white/5">
                    <th className="w-8 px-3 py-2.5" />
                    <th className="text-left px-3 py-2.5 font-medium w-16">ID</th>
                    <th className="text-left px-3 py-2.5 font-medium">Service Name</th>
                    <th className="text-left px-3 py-2.5 font-medium w-28">Provider Cat.</th>
                    <th className="text-right px-3 py-2.5 font-medium w-20">Min / Max</th>
                    <th className="text-right px-3 py-2.5 font-medium w-20">Cost/K</th>
                    <th className="text-right px-3 py-2.5 font-medium w-24">Markup %</th>
                    <th className="text-right px-3 py-2.5 font-medium w-24">
                      <span className="text-primary">Retail/K</span>
                    </th>
                    <th className="text-left px-3 py-2.5 font-medium w-44">Our Category</th>
                  </tr>
                </thead>
                <tbody className="bg-card divide-y divide-white/5">
                  {filteredServices.length === 0 ? (
                    <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No services match your search</td></tr>
                  ) : filteredServices.map(svc => {
                    const row = rows[svc.serviceId];
                    if (!row) return null;
                    const margin = svc.rate > 0 ? ((row.retailPrice - svc.rate) / svc.rate * 100).toFixed(0) : "∞";

                    return (
                      <tr key={svc.serviceId}
                        className={`hover:bg-white/2 transition-colors ${row.selected ? "bg-primary/5" : ""}`}
                        onClick={() => toggleRow(svc.serviceId)}
                      >
                        <td className="px-3 py-2.5" onClick={e => e.stopPropagation()}>
                          <input
                            type="checkbox" className="rounded cursor-pointer"
                            checked={row.selected}
                            onChange={() => toggleRow(svc.serviceId)}
                          />
                        </td>
                        <td className="px-3 py-2.5 font-mono text-muted-foreground">{svc.serviceId}</td>
                        <td className="px-3 py-2.5">
                          <p className="font-medium truncate max-w-[220px]">{svc.name}</p>
                          <p className="text-muted-foreground">{svc.type}</p>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground text-[10px] truncate block max-w-[100px]">
                            {svc.category}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-muted-foreground whitespace-nowrap">
                          {svc.min.toLocaleString()}<br />{svc.max.toLocaleString()}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono">${svc.rate.toFixed(4)}</td>

                        {/* Markup % — editable per row */}
                        <td className="px-3 py-2.5 text-right" onClick={e => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <Input
                              type="number" min={0} step={1}
                              value={row.markupPct}
                              disabled={row.manualRetail}
                              onChange={e => updateRowMarkup(svc.serviceId, Number(e.target.value))}
                              className="h-6 w-16 text-xs text-right py-0 px-1"
                            />
                            <span className="text-muted-foreground">%</span>
                          </div>
                        </td>

                        {/* Retail price — auto or manual */}
                        <td className="px-3 py-2.5 text-right" onClick={e => e.stopPropagation()}>
                          <div className="flex flex-col items-end gap-0.5">
                            <div className="flex items-center gap-1">
                              <span className="text-muted-foreground">$</span>
                              <Input
                                type="number" min={0} step={0.0001}
                                value={row.retailPrice}
                                onChange={e => updateRowRetail(svc.serviceId, Number(e.target.value))}
                                className={`h-6 w-20 text-xs text-right py-0 px-1 ${row.manualRetail ? "border-amber-500/50" : "border-green-500/30"}`}
                              />
                            </div>
                            <span className={`text-[10px] ${row.manualRetail ? "text-amber-400" : "text-green-400"}`}>
                              {row.manualRetail ? "manual" : `+${margin}%`}
                            </span>
                          </div>
                        </td>

                        {/* Our internal category */}
                        <td className="px-3 py-2.5" onClick={e => e.stopPropagation()}>
                          <Select
                            value={row.categoryId ? String(row.categoryId) : ""}
                            onValueChange={v => updateRowCategory(svc.serviceId, Number(v))}
                          >
                            <SelectTrigger className={`h-6 text-xs ${!row.categoryId ? "border-red-500/30" : ""}`}>
                              <SelectValue placeholder="Pick…" />
                            </SelectTrigger>
                            <SelectContent>
                              {cats.map(c => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                  {c.platform?.displayName ? `${c.platform.displayName} › ` : ""}{c.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bottom action bar */}
            <div className="shrink-0 flex items-center justify-between pt-2 border-t border-white/5">
              <p className="text-xs text-muted-foreground">
                {selectedCount} service{selectedCount !== 1 ? "s" : ""} selected ·{" "}
                Avg retail markup: <span className="text-primary font-semibold">{globalMarkup}%</span>
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleClose}>Cancel</Button>
                <Button
                  size="sm" className="gap-1.5"
                  onClick={importSelected}
                  disabled={selectedCount === 0}
                >
                  <Download className="w-3.5 h-3.5" />
                  Import {selectedCount} Selected
                </Button>
              </div>
            </div>
          </>
        )}

        {/* ── Importing spinner ── */}
        {step === "importing" && (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="font-medium">Creating offers…</p>
            <p className="text-xs text-muted-foreground">Importing {selectedCount} services into your catalogue</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ══════════════════════════════════════════════
   Main Providers Page
══════════════════════════════════════════════ */
export default function AdminProviders() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [testResults, setTestResults] = useState<Record<number, TestResult | "loading">>({});
  const [importTarget, setImportTarget] = useState<{ id: number; name: string } | null>(null);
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
    } catch {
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

      {/* How markup works info */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex gap-3">
        <TrendingUp className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-xs font-semibold text-primary">Markup-based pricing</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            When importing services, set a <strong className="text-foreground">markup percentage</strong> — for example 50% on a $1.00 cost gives you a $1.50 retail price. You can set it globally or per individual service. The wholesale cost is stored separately so you always know your margin.
          </p>
        </div>
      </div>

      {/* Provider cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {isLoading ? (
          [...Array(2)].map((_, i) => <div key={i} className="h-40 rounded-xl bg-card border border-white/5 animate-pulse" />)
        ) : (providers ?? []).length === 0 ? (
          <div className="col-span-2 rounded-xl border border-white/5 bg-card p-10 text-center">
            <Zap className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No providers configured yet</p>
            <p className="text-xs text-muted-foreground mt-1">Add a provider to start importing services</p>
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
                  <div className="flex items-center gap-1.5">
                    <Circle className={`w-2 h-2 fill-current ${p.isActive ? "text-green-400" : "text-muted-foreground"}`} />
                    <span className="text-xs text-muted-foreground">{p.isActive ? "Active" : "Inactive"}</span>
                  </div>
                </div>

                {result && result !== "loading" && (
                  <div className={`rounded-lg px-3 py-2 text-xs flex items-center gap-2 ${result.ok ? "bg-green-500/10 border border-green-500/20 text-green-400" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
                    {result.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                    <span className="flex-1">{result.message}</span>
                    <span className="text-muted-foreground font-mono">{result.latencyMs}ms</span>
                  </div>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs h-7" disabled={result === "loading"} onClick={() => testConnection(p.id)}>
                    {result === "loading" ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3 text-primary" />}
                    Test Connection
                  </Button>
                  <Button
                    size="sm" className="gap-1.5 text-xs h-7"
                    onClick={() => setImportTarget({ id: p.id, name: p.name })}
                  >
                    <Download className="w-3 h-3" /> Import Services
                  </Button>
                  <div className="ml-auto flex gap-1">
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEdit(p)}><Pencil className="w-3 h-3" /></Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => del.mutate({ id: p.id })}><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add/Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md bg-card border-white/10">
          <DialogHeader><DialogTitle className="text-sm">{editing ? "Edit Provider" : "Add Provider"}</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Provider Name</FormLabel><FormControl><Input {...field} placeholder="SMMKings, PanelKings, etc." /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="apiUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">API URL</FormLabel>
                  <FormControl><Input {...field} placeholder="https://smmkings.com/api/v2" /></FormControl>
                  <p className="text-[10px] text-muted-foreground">Standard SMM panel API endpoint (supports POST with key + action parameters)</p>
                  <FormMessage />
                </FormItem>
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
                <Button type="submit" size="sm" disabled={create.isPending || update.isPending}>{editing ? "Update" : "Create"}</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Import dialog */}
      {importTarget && (
        <ImportDialog
          open={!!importTarget}
          onClose={() => { setImportTarget(null); qc.invalidateQueries({ queryKey: ["listOffers"] }); }}
          providerId={importTarget.id}
          providerName={importTarget.name}
        />
      )}
    </div>
  );
}
