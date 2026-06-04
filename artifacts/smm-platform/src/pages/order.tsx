import { useParams, Link } from "wouter";
import { useGetOffer, getGetOfferQueryKey, useCreateOrder, useGetSocialProfile } from "@workspace/api-client-react";
import { getGetSocialProfileQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShieldCheck, Zap, CreditCard, User, CheckCircle2, AlertCircle, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import SeoHead from "@/components/seo-head";
import PublicNav from "@/components/public-nav";
import { useState, useEffect, useRef } from "react";

const GATEWAYS = [
  { value: "paddle", label: "💳 Paddle — Card, Apple Pay, Google Pay", desc: "All cards accepted worldwide" },
  { value: "paystack", label: "🏦 Paystack — Card, Bank Transfer, Mobile Money", desc: "Best for Nigeria, Ghana, Kenya" },
  { value: "flutterwave", label: "📱 Flutterwave — M-Pesa, MTN MoMo, Card", desc: "Best for Africa" },
  { value: "nowpayments", label: "₿ NOWPayments — USDT, USDC, Bitcoin", desc: "Crypto — worldwide, borderless" },
];

const QUICK_QTY = [100, 500, 1000, 5000, 10000, 50000];

const schema = z.object({
  buyerEmail: z.string().email("Enter a valid email"),
  targetUsername: z.string().min(2, "Enter your social media username"),
  quantity: z.coerce.number().min(100, "Minimum 100").max(1000000, "Maximum 1,000,000"),
  gatewayUsed: z.string().min(1, "Select a payment gateway"),
});

type FormData = z.infer<typeof schema>;

function ProfileCard({ platform, username }: { platform: string; username: string }) {
  const cleanUser = username.replace(/^@/, "").trim();
  const { data: profile, isLoading, isFetching } = useGetSocialProfile(
    { platform, username: cleanUser },
    {
      query: {
        enabled: cleanUser.length >= 2,
        queryKey: getGetSocialProfileQueryKey({ platform, username: cleanUser }),
        staleTime: 60_000,
      }
    }
  );

  if (!cleanUser || cleanUser.length < 2) return null;

  if (isLoading || isFetching) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-lg bg-card/50 border border-white/5 animate-pulse">
        <div className="w-10 h-10 rounded-full bg-white/10" />
        <div className="flex-1 space-y-1">
          <div className="h-3 w-24 bg-white/10 rounded" />
          <div className="h-2.5 w-40 bg-white/10 rounded" />
        </div>
      </div>
    );
  }

  if (!profile?.found) {
    return (
      <div className="flex items-center gap-2.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
        <AlertCircle className="w-4 h-4 shrink-0" />
        Profile not found for @{cleanUser}. Double-check the username and ensure the account is public.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
      {profile.profilePic ? (
        <img src={profile.profilePic} alt={profile.displayName ?? cleanUser} className="w-10 h-10 rounded-full object-cover border border-white/10" />
      ) : (
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
          <User className="w-5 h-5 text-primary" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-semibold truncate">{profile.displayName ?? cleanUser}</span>
          {profile.verified && <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
          {profile.followerCount && (
            <span><strong className="text-foreground">{profile.followerCount.toLocaleString()}</strong> followers</span>
          )}
          <span className="text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Account found
          </span>
        </div>
        {profile.bio && <p className="text-[10px] text-muted-foreground mt-1 truncate">{profile.bio}</p>}
      </div>
    </div>
  );
}

export default function OrderPage() {
  const params = useParams<{ offerId: string }>();
  const offerId = parseInt(params.offerId ?? "0", 10);
  const { toast } = useToast();
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);
  const usernameValue = useRef<string>("");

  const { data: offer, isLoading } = useGetOffer(offerId, {
    query: { enabled: !!offerId, queryKey: getGetOfferQueryKey(offerId) },
  });

  const createOrder = useCreateOrder({
    mutation: {
      onSuccess: (order) => {
        setOrderId(order.id);
        setSuccess(true);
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

  const watchUsername = form.watch("targetUsername");
  const watchQuantity = form.watch("quantity") || 0;
  const total = offer ? (Number(offer.retailPricePerK) * watchQuantity / 1000).toFixed(2) : "0.00";
  const platformSlug = offer?.category?.platform?.slug ?? "instagram";

  useEffect(() => {
    if (offer?.minQuantity) {
      form.setValue("quantity", offer.minQuantity);
    }
  }, [offer?.minQuantity]);

  function onSubmit(data: FormData) {
    if (!offer) return;
    createOrder.mutate({ data: { ...data, offerId: offer.id } });
  }

  if (success && orderId) {
    return (
      <div className="min-h-screen bg-background">
        <SeoHead title="Order Placed" noIndex />
        <PublicNav />
        <div className="max-w-md mx-auto px-4 sm:px-6 py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Order Placed!</h1>
          <p className="text-muted-foreground text-sm mb-1">Your order <strong className="text-foreground">#{orderId}</strong> is pending payment confirmation.</p>
          <p className="text-muted-foreground text-xs mb-8">Delivery begins automatically once payment is confirmed.</p>
          <div className="flex gap-3 justify-center">
            <Link href={`/track?orderId=${orderId}`}>
              <Button variant="outline" size="sm">Track Order</Button>
            </Link>
            <Link href="/services/instagram">
              <Button size="sm">Order More</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SeoHead title={offer ? `Order — ${offer.title}` : "Place Order"} noIndex />
      <PublicNav />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Place Your Order</h1>
          <p className="text-muted-foreground text-sm">Complete the form below. Delivery starts within 60 seconds of payment.</p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
        ) : !offer ? (
          <div className="text-center py-16 text-muted-foreground">Offer not found.</div>
        ) : (
          <div className="space-y-5">
            {/* Offer summary card */}
            <div className="p-5 rounded-xl border border-primary/25 bg-gradient-to-br from-primary/10 to-primary/5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h2 className="font-bold text-base leading-snug mb-1">{offer.title}</h2>
                  {offer.description && (
                    <p className="text-xs text-muted-foreground leading-relaxed mb-2">{offer.description}</p>
                  )}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>Min: <strong className="text-foreground">{offer.minQuantity.toLocaleString()}</strong></span>
                    <span>Max: <strong className="text-foreground">{offer.maxQuantity.toLocaleString()}</strong></span>
                    <span className="text-primary font-semibold">${Number(offer.retailPricePerK).toFixed(2)}/1K</span>
                  </div>
                </div>
                <Badge className="shrink-0 bg-primary/20 text-primary border-primary/30 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> Instant
                </Badge>
              </div>
            </div>

            {/* Form */}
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
                          <Input placeholder="you@example.com" type="email" autoComplete="email" {...field} data-testid="input-email" />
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
                        <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">
                          Social Media Username
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="@yourhandle"
                            {...field}
                            data-testid="input-username"
                          />
                        </FormControl>
                        <FormMessage />
                        {watchUsername && watchUsername.length >= 2 && (
                          <div className="mt-2">
                            <ProfileCard platform={platformSlug} username={watchUsername} />
                          </div>
                        )}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Quantity</FormLabel>
                        {/* Quick select buttons */}
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {QUICK_QTY.filter(q => q >= offer.minQuantity && q <= offer.maxQuantity).map(q => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => form.setValue("quantity", q)}
                              className={`px-2.5 py-1 rounded text-xs transition-colors ${
                                Number(field.value) === q
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-background border border-white/10 text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              {q.toLocaleString()}
                            </button>
                          ))}
                        </div>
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
                              <SelectValue placeholder="Select how you'd like to pay" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {GATEWAYS.map(g => (
                              <SelectItem key={g.value} value={g.value}>
                                <span className="flex flex-col">
                                  <span className="font-medium">{g.label}</span>
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Price breakdown */}
                  <div className="rounded-xl bg-background/60 border border-white/5 p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Price per 1,000</span>
                      <span>${Number(offer.retailPricePerK).toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Quantity</span>
                      <span>{watchQuantity.toLocaleString()}</span>
                    </div>
                    <div className="border-t border-white/5 pt-2 flex items-center justify-between">
                      <span className="text-sm font-medium">Total</span>
                      <span className="text-2xl font-bold text-primary">${total}</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full gap-2 text-base py-5"
                    disabled={createOrder.isPending}
                    data-testid="button-submit-order"
                  >
                    <CreditCard className="w-4 h-4" />
                    {createOrder.isPending ? "Placing Order…" : `Pay $${total}`}
                  </Button>
                </form>
              </Form>
            </div>

            {/* Trust row */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: ShieldCheck, text: "No password required" },
                { icon: Zap, text: "Instant start after payment" },
                { icon: CheckCircle2, text: "30-day retention guarantee" },
                { icon: CreditCard, text: "Secure payment processing" },
              ].map(({ icon: Ic, text }) => (
                <div key={text} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Ic className="w-3.5 h-3.5 text-primary shrink-0" />
                  {text}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
