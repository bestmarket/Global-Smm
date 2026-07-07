import { useCreateTicket } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MessageSquare, CheckCircle2 } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import PublicNav from "@/components/public-nav";
import SeoHead from "@/components/seo-head";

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
    <div className="min-h-screen bg-gray-50">
      <PublicNav />
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Contact Support</h1>
          <p className="text-sm text-gray-500">Our team responds within 24 hours. For urgent orders, include your order ID.</p>
        </div>

        {submitted ? (
          <div className="p-8 rounded-2xl border border-emerald-200 bg-emerald-50 text-center shadow-sm">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <h2 className="font-bold text-gray-900 mb-2">Ticket Submitted!</h2>
            <p className="text-sm text-gray-500">We have received your message and will respond to your email within 24 hours.</p>
          </div>
        ) : (
          <div className="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="buyerEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="you@example.com" type="email"
                          className="rounded-xl border-gray-200 bg-gray-50 focus:bg-white" {...field} />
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
                      <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                        Order ID <span className="text-gray-400 font-normal normal-case">(optional)</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 1042" type="number"
                          className="rounded-xl border-gray-200 bg-gray-50 focus:bg-white" {...field} />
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
                      <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Subject</FormLabel>
                      <FormControl>
                        <Input placeholder="What is your issue?"
                          className="rounded-xl border-gray-200 bg-gray-50 focus:bg-white" {...field} />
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
                      <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Message</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe your issue in detail..."
                          className="min-h-[120px] resize-none rounded-xl border-gray-200 bg-gray-50 focus:bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <button
                  type="submit"
                  disabled={createTicket.isPending}
                  className="w-full py-3.5 text-sm font-bold text-white bg-primary rounded-full hover:bg-primary/90 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {createTicket.isPending ? "Submitting..." : "Submit Ticket"}
                </button>
              </form>
            </Form>
          </div>
        )}
      </div>
    </div>
  );
}
