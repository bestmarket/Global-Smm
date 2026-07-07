import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Play, Pencil, Trash2, Clock, Circle } from "lucide-react";
import {
  useListCronJobs, getListCronJobsQueryKey,
  useCreateCronJob, useUpdateCronJob, useDeleteCronJob, useTriggerCronJob,
} from "@workspace/api-client-react";

const JOB_TYPES = [
  { value: "process_subscriptions", label: "Process Recurring Orders" },
  { value: "sync_provider_orders", label: "Sync Provider Order Status" },
  { value: "cleanup_old_orders", label: "Clean Up Old Orders" },
];

const CRON_PRESETS = [
  { label: "Every minute", value: "* * * * *" },
  { label: "Every hour", value: "0 * * * *" },
  { label: "Every day at midnight", value: "0 0 * * *" },
  { label: "Every day at 6am", value: "0 6 * * *" },
  { label: "Every day at noon", value: "0 12 * * *" },
  { label: "Every Sunday midnight", value: "0 0 * * 0" },
  { label: "Every month (1st)", value: "0 0 1 * *" },
];

const STATUS_COLORS: Record<string, string> = {
  idle: "text-muted-foreground",
  running: "text-blue-400",
  success: "text-green-400",
  failed: "text-red-400",
};

const schema = z.object({
  name: z.string().min(1, "Name required"),
  jobType: z.string().min(1, "Select job type"),
  cronExpression: z.string().min(1, "Cron expression required"),
  isEnabled: z.boolean().default(true),
});
type FormData = z.infer<typeof schema>;

export default function AdminCronJobs() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: jobs, isLoading } = useListCronJobs({ query: { queryKey: getListCronJobsQueryKey() } });

  const create = useCreateCronJob({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListCronJobsQueryKey() }); setDialogOpen(false); toast({ title: "Cron job created" }); } } });
  const update = useUpdateCronJob({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListCronJobsQueryKey() }); setDialogOpen(false); toast({ title: "Cron job updated" }); } } });
  const del = useDeleteCronJob({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListCronJobsQueryKey() }); toast({ title: "Cron job deleted" }); } } });
  const triggerJob = useTriggerCronJob({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListCronJobsQueryKey() }); toast({ title: "Job triggered manually" }); } } });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", jobType: "", cronExpression: "0 * * * *", isEnabled: true },
  });

  function openCreate() {
    setEditing(null);
    form.reset({ name: "", jobType: "", cronExpression: "0 * * * *", isEnabled: true });
    setDialogOpen(true);
  }

  function openEdit(job: any) {
    setEditing(job);
    form.reset({ name: job.name, jobType: job.jobType, cronExpression: job.cronExpression, isEnabled: job.isEnabled });
    setDialogOpen(true);
  }

  function onSubmit(data: FormData) {
    if (editing) {
      update.mutate({ id: editing.id, data });
    } else {
      create.mutate({ data });
    }
  }

  function toggleEnabled(job: any) {
    update.mutate({ id: job.id, data: { name: job.name, jobType: job.jobType, cronExpression: job.cronExpression, isEnabled: !job.isEnabled } });
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Cron Jobs</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Schedule automated tasks — checked every 60 seconds</p>
        </div>
        <Button size="sm" className="gap-1.5 text-xs" onClick={openCreate}>
          <Plus className="w-3.5 h-3.5" /> Add Job
        </Button>
      </div>

      {/* Reference card */}
      <div className="rounded-xl border border-white/5 bg-card/50 p-4">
        <p className="text-xs font-medium mb-2 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-primary" /> Cron Expression Reference</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {CRON_PRESETS.slice(1).map(p => (
            <div key={p.value} className="text-xs">
              <code className="font-mono text-primary">{p.value}</code>
              <p className="text-muted-foreground">{p.label}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3">Format: <code className="font-mono">minute hour day-of-month month day-of-week</code></p>
      </div>

      <div className="rounded-xl border border-white/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/50">
            <tr className="text-xs text-muted-foreground border-b border-white/5">
              <th className="text-left px-4 py-3 font-medium">Name</th>
              <th className="text-left px-4 py-3 font-medium">Job Type</th>
              <th className="text-left px-4 py-3 font-medium">Schedule</th>
              <th className="text-left px-4 py-3 font-medium">Last Run</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-left px-4 py-3 font-medium">Enabled</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-white/5">
            {isLoading ? (
              [...Array(3)].map((_, i) => (
                <tr key={i}>{[...Array(7)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted/50 rounded animate-pulse" /></td>)}</tr>
              ))
            ) : (jobs ?? []).length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-12 text-center">
                <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No cron jobs configured</p>
                <p className="text-xs text-muted-foreground mt-1">Add a job to automate order processing and syncs</p>
              </td></tr>
            ) : (
              (jobs ?? []).map(job => (
                <tr key={job.id} className="hover:bg-white/2">
                  <td className="px-4 py-3">
                    <p className="text-xs font-medium">{job.name}</p>
                    {job.lastRunMessage && <p className="text-xs text-muted-foreground mt-0.5 max-w-[180px] truncate">{job.lastRunMessage}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {JOB_TYPES.find(t => t.value === job.jobType)?.label ?? job.jobType}
                  </td>
                  <td className="px-4 py-3">
                    <code className="font-mono text-xs text-primary">{job.cronExpression}</code>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {job.lastRunAt ? new Date(job.lastRunAt).toLocaleString() : "Never"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Circle className={`w-2 h-2 fill-current ${STATUS_COLORS[job.lastRunStatus ?? "idle"]}`} />
                      <span className={`text-xs ${STATUS_COLORS[job.lastRunStatus ?? "idle"]}`}>{job.lastRunStatus ?? "idle"}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Switch checked={job.isEnabled} onCheckedChange={() => toggleEnabled(job)} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-green-400 hover:text-green-300"
                        title="Run now"
                        onClick={() => triggerJob.mutate({ id: job.id })}>
                        <Play className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEdit(job)}>
                        <Pencil className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                        onClick={() => del.mutate({ id: job.id })}>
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
            <DialogTitle className="text-sm">{editing ? "Edit Cron Job" : "Add Cron Job"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Job Name</FormLabel><FormControl><Input {...field} placeholder="Process subscriptions hourly" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="jobType" render={({ field }) => (
                <FormItem><FormLabel className="text-xs">Job Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger className="text-xs"><SelectValue placeholder="Select type" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {JOB_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                    </SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="cronExpression" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Cron Expression</FormLabel>
                  <div className="flex gap-2">
                    <FormControl><Input {...field} placeholder="0 * * * *" className="font-mono" /></FormControl>
                    <Select onValueChange={(v) => form.setValue("cronExpression", v)}>
                      <SelectTrigger className="w-[130px] text-xs"><SelectValue placeholder="Preset" /></SelectTrigger>
                      <SelectContent>
                        {CRON_PRESETS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <p className="text-xs text-muted-foreground">minute hour day month weekday</p>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="isEnabled" render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <FormLabel className="text-xs !mt-0">Enabled</FormLabel>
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
    </div>
  );
}
