import { useParams } from "wouter";
import { useGetOffer, getGetOfferQueryKey, useCreateOrder } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShieldCheck, Zap, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import PublicNav from "@/components/public-nav";

const GATEWAYS = [
  { value: "paddle", label: "Paddle / Dodo Payments (Card, Apple Pay, Google Pay)" },
  { value: "paystack", label: "Paystack (Card, Bank Transfer, Mobile Money)" },
  { value: "flutterwave", label: "Flutterwave (M-Pesa, Momo, Card)" },
  { value: "nowpayments", label: "NOWPayments (USDT/USDC Crypto)" },
];

const schema = z.object({
  buyerEmail: z.string().email("Enter a valid email"),
  targetUsername: z.string().min(2, "Enter your social media username").regex(/^[a-zA-Z0-9._]{2,}$/, "Invalid username"),
  quantity: z.coerce.number().min(100, "Minimum 100").max(1000000, "Maximum 1,000,000"),
  gatewayUsed: z.string().min(1, "Select a payment gateway"),
});

type FormData = z.infer<typeof schema>;

export default function OrderPage() {
  const params = useParams<{ offerId: string }>();
  const offerId = parseInt(params.offerId ?? "0", 10);
  const { toast } = useToast();

  const { data: offer, isLoading } = useGetOffer(offerId, {
    query: { enabled: !!offerId, queryKey: getGetOfferQueryKey(offerId) },
  });

  const createOrder = useCreateOrder({
    mutation: {
      onSuccess: (order) => {
        toast({
          title: "Order placed!",
          description: `Order #${order.id} is pending payment confirmation.`,
        });
        form.reset();
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to place order. Please try again.", variant: "destructive" });
      },
    },
  });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { buyerEmail: "", targetUsername: "", quantity: offer?.minQuantity ?? 100, gatewayUsed: "" },
  });

  const quantity = form.watch("quantity") || 0;
  const total = offer ? (Number(offer.retailPricePerK) * quantity / 1000).toFixed(2) : "0.00";

  function onSubmit(data: FormData) {
    if (!offer) return;
    createOrder.mutate({ data: { ...data, offerId: offer.id } });
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">Place Order</h1>
          <p className="text-muted-foreground text-sm">Complete the form below to submit your order.</p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        ) : !offer ? (
          <div className="text-center py-16 text-muted-foreground">Offer not found.</div>
        ) : (
          <div className="space-y-5">
            {/* Offer summary */}
            <div className="p-5 rounded-xl border border-primary/20 bg-primary/5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold text-sm">{offer.title}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    ${Number(offer.retailPricePerK).toFixed(2)} per 1,000 &middot; Min {offer.minQuantity.toLocaleString()} &middot; Max {offer.maxQuantity.toLocaleString()}
                  </p>
                </div>
                <Badge className="bg-primary/10 text-primary border-0 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> Instant
                </Badge>
              </div>
            </div>

            {/* Order form */}
            <div className="p-5 rounded-xl border border-white/5 bg-card">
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
                    name="targetUsername"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Social Media Username</FormLabel>
                        <FormControl>
                          <Input placeholder="@username" {...field} data-testid="input-username" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Quantity</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={offer.minQuantity}
                            max={offer.maxQuantity}
                            step={100}
                            {...field}
                            data-testid="input-quantity"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="gatewayUsed"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Payment Method</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-gateway">
                              <SelectValue placeholder="Select payment gateway" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {GATEWAYS.map(g => (
                              <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Total */}
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="text-sm text-muted-foreground">Total</span>
                    <span className="text-xl font-bold">${total}</span>
                  </div>

                  <Button
                    type="submit"
                    className="w-full gap-2"
                    disabled={createOrder.isPending}
                    data-testid="button-submit-order"
                  >
                    <CreditCard className="w-4 h-4" />
                    {createOrder.isPending ? "Placing Order..." : "Place Order"}
                  </Button>
                </form>
              </Form>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
              Your order is protected by our 30-day retention guarantee.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
