import { useCreateTicket } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MessageSquare, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import PublicNav from "@/components/public-nav";

const schema = z.object({
  buyerEmail: z.string().email("Enter a valid email"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(20, "Please describe your issue in detail"),
  orderId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function SupportPage() {
  const [submitted, setSubmitted] = useState(false);
  const createTicket = useCreateTicket({
    mutation: {
      onSuccess: () => setSubmitted(true),
    },
  });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { buyerEmail: "", subject: "", message: "", orderId: "" },
  });

  function onSubmit(data: FormData) {
    const orderId = data.orderId ? parseInt(data.orderId, 10) : undefined;
    createTicket.mutate({ data: { buyerEmail: data.buyerEmail, subject: data.subject, message: data.message, orderId: orderId ?? null } });
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Contact Support</h1>
          <p className="text-sm text-muted-foreground">Our team responds within 24 hours.</p>
        </div>

        {submitted ? (
          <div className="p-8 rounded-xl border border-green-500/20 bg-green-500/5 text-center">
            <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-3" />
            <h2 className="font-semibold mb-2">Ticket Submitted</h2>
            <p className="text-sm text-muted-foreground">We have received your message and will respond to your email shortly.</p>
          </div>
        ) : (
          <div className="p-6 rounded-xl border border-white/5 bg-card">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="buyerEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="you@example.com" type="email" {...field} data-testid="input-email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="orderId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Order ID <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 1042" type="number" {...field} data-testid="input-order-id" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Subject</FormLabel>
                      <FormControl>
                        <Input placeholder="What is your issue?" {...field} data-testid="input-subject" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Message</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe your issue in detail..."
                          className="min-h-[120px] resize-none"
                          {...field}
                          data-testid="textarea-message"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={createTicket.isPending} data-testid="button-submit">
                  {createTicket.isPending ? "Submitting..." : "Submit Ticket"}
                </Button>
              </form>
            </Form>
          </div>
        )}
      </div>
    </div>
  );
}
