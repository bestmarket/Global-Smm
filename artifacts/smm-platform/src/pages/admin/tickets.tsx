import { useState } from "react";
import { useListTickets, getListTicketsQueryKey, useGetTicket, getGetTicketQueryKey, useReplyToTicket } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Clock, CheckCircle2, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const replySchema = z.object({
  adminReply: z.string().min(1, "Reply cannot be empty"),
  status: z.string().min(1),
});
type ReplyData = z.infer<typeof replySchema>;

function TicketDetailDialog({ ticketId, open, onClose }: { ticketId: number | null; open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: ticket } = useGetTicket(ticketId ?? 0, {
    query: { enabled: !!ticketId, queryKey: getGetTicketQueryKey(ticketId ?? 0) },
  });

  const reply = useReplyToTicket({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListTicketsQueryKey() });
        if (ticketId) qc.invalidateQueries({ queryKey: getGetTicketQueryKey(ticketId) });
        toast({ title: "Reply sent" });
      },
    },
  });

  const form = useForm<ReplyData>({
    resolver: zodResolver(replySchema),
    defaultValues: { adminReply: ticket?.adminReply ?? "", status: ticket?.status ?? "open" },
    values: { adminReply: ticket?.adminReply ?? "", status: ticket?.status ?? "open" },
  });

  if (!ticket) return null;

  function onSubmit(data: ReplyData) {
    if (!ticketId) return;
    reply.mutate({ id: ticketId, data: { adminReply: data.adminReply, status: data.status } });
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg bg-card border-white/10">
        <DialogHeader>
          <DialogTitle className="text-sm">Ticket #{ticket.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-muted/20 border border-white/5">
            <div className="text-xs text-muted-foreground mb-1">{ticket.buyerEmail} · {new Date(ticket.createdAt).toLocaleString()}</div>
            <div className="font-medium text-sm mb-2">{ticket.subject}</div>
            <p className="text-xs text-muted-foreground leading-relaxed">{ticket.message}</p>
          </div>

          {ticket.adminReply && (
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
              <div className="text-xs text-primary mb-1">Admin Reply</div>
              <p className="text-xs leading-relaxed">{ticket.adminReply}</p>
            </div>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
              <FormField control={form.control} name="adminReply" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Reply</FormLabel>
                  <FormControl>
                    <Textarea {...field} placeholder="Type your response..." className="min-h-[100px] resize-none" data-testid="textarea-reply" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="flex gap-2 items-center">
                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem className="flex-1">
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="text-xs" data-testid="select-status">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" size="sm" disabled={reply.isPending} data-testid="button-send-reply">
                  {reply.isPending ? "Sending..." : "Send Reply"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminTickets() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);

  const { data: tickets, isLoading } = useListTickets(
    { status: statusFilter || undefined },
    { query: { queryKey: getListTicketsQueryKey({ status: statusFilter }) } }
  );

  const openCount = tickets?.filter(t => t.status === "open").length ?? 0;
  const resolvedCount = tickets?.filter(t => t.status === "resolved").length ?? 0;

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Support Tickets</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{openCount} open · {resolvedCount} resolved</p>
        </div>
        <Select value={statusFilter} onValueChange={v => setStatusFilter(v === "all" ? "" : v)}>
          <SelectTrigger className="w-32 text-xs" data-testid="select-filter">
            <SelectValue placeholder="All tickets" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        {isLoading ? (
          [...Array(4)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-card border border-white/5 animate-pulse" />)
        ) : (tickets ?? []).length === 0 ? (
          <div className="text-center py-16">
            <MessageSquare className="w-8 h-8 mx-auto mb-3 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">No tickets</p>
          </div>
        ) : (
          (tickets ?? []).map(ticket => (
            <button
              key={ticket.id}
              className="w-full text-left p-4 rounded-xl border border-white/5 bg-card hover:border-primary/20 transition-all group"
              onClick={() => setSelectedTicketId(ticket.id)}
              data-testid={`row-ticket-${ticket.id}`}
            >
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-muted-foreground font-mono">#{ticket.id}</span>
                    <Badge className={`text-xs border-0 flex items-center gap-1 ${ticket.status === "resolved" ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"}`}>
                      {ticket.status === "resolved" ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                      {ticket.status}
                    </Badge>
                    {!ticket.adminReply && ticket.status === "open" && (
                      <Badge className="text-xs border-0 bg-primary/10 text-primary">Awaiting reply</Badge>
                    )}
                  </div>
                  <div className="font-medium text-sm truncate">{ticket.subject}</div>
                  <div className="text-xs text-muted-foreground truncate mt-0.5">{ticket.buyerEmail} · {new Date(ticket.createdAt).toLocaleDateString()}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              </div>
            </button>
          ))
        )}
      </div>

      <TicketDetailDialog
        ticketId={selectedTicketId}
        open={!!selectedTicketId}
        onClose={() => setSelectedTicketId(null)}
      />
    </div>
  );
}
