import { useParams, Link } from "wouter";
import { useGetOffer, getGetOfferQueryKey, useCreateOrder, useGetSocialProfile } from "@workspace/api-client-react";
import { getGetSocialProfileQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShieldCheck, Zap, CreditCard, User, CheckCircle2, AlertCircle, Lock, ArrowLeft } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import SeoHead from "@/components/seo-head";
import PublicNav from "@/components/public-nav";
import { useEffect } from "react";
import { useState } from "react";

const GATEWAYS = [
  { value: "paddle", label: "💳 Card / Apple Pay / Google Pay", desc: "Powered by Paddle — all major cards" },
  { value: "paystack", label: "🏦 Paystack — Card, Bank, Mobile Money", desc: "Best for Nigeria, Ghana, Kenya" },
  { value: "flutterwave", label: "📱 Flutterwave — M-Pesa, MTN MoMo, Card", desc: "Best for Africa" },
  { value: "nowpayments", label: "₿ Crypto — USDT, USDC, Bitcoin", desc: "Borderless crypto payments" },
];

const QUICK_QTY = [100, 500, 1000, 5000, 10000, 50000];

const schema = z.object({
  buyerEmail: z.string().email("Enter a valid email"),
  targetUsername: z.string().min(2, "Enter your social media username"),
  quantity: z.coerce.number().min(100, "Minimum 100").max(1000000, "Maximum 1,000,000"),
  gatewayUsed: z.string().min(1, "Select a payment method"),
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
      <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200 animate-pulse">
        <div className="w-10 h-10 rounded-full bg-gray-200" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-24 bg-gray-200 rounded" />
          <div className="h-2.5 w-40 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!profile?.found) {
    return (
      <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-700">
        <AlertCircle className="w-4 h-4 shrink-0" />
        Profile not found for @{cleanUser}. Double-check the username and ensure the account is public.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
      {profile.profilePic ? (
        <img src={profile.profilePic} alt={profile.displayName ?? cleanUser} className="w-10 h-10 rounded-full object-cover border border-emerald-200" />
      ) : (
        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
          <User className="w-5 h-5 text-emerald-600" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold text-gray-900 truncate">{profile.displayName ?? cleanUser}</span>
          {profile.verified && <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0" />}
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
          {profile.followerCount && (
            <span><strong className="text-gray-800">{profile.followerCount.toLocaleString()}</strong> followers</span>
          )}
          <span className="text-emerald-600 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3 h-3" /> Account verified
          </span>
        </div>
        {profile.bio && <p className="text-[10px] text-gray-400 mt-1 truncate">{profile.bio}</p>}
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
    if (offer?.minQuantity) form.setValue("quantity", offer.minQuantity);
  }, [offer?.minQuantity]);

  function onSubmit(data: FormData) {
    if (!offer) return;
    createOrder.mutate({ data: { ...data, offerId: offer.id } });
  }

  if (success && orderId) {
    return (
      <div className="min-h-screen bg-white">
        <SeoHead title="Order Placed" noIndex />
        <PublicNav />
        <div className="max-w-md mx-auto px-4 sm:px-6 py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6 shadow-sm">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Order Placed!</h1>
          <p className="text-gray-500 text-sm mb-1">Your order <strong className="text-gray-900">#{orderId}</strong> is being processed.</p>
          <p className="text-gray-400 text-xs mb-8">Delivery begins automatically once payment is confirmed. Check your email for updates.</p>
          <div className="flex gap-3 justify-center">
            <Link href={`/track?orderId=${orderId}`}>
              <button className="px-5 py-2.5 text-sm font-semibold text-gray-700 border border-gray-200 rounded-full hover:bg-gray-50 transition-colors">
                Track Order
              </button>
            </Link>
            <Link href="/services/instagram">
              <button className="px-5 py-2.5 text-sm font-semibold text-white bg-primary rounded-full hover:bg-primary/90 transition-colors">
                Order More
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SeoHead title={offer ? `Order — ${offer.title}` : "Place Order"} noIndex />
      <PublicNav />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        {/* Back link */}
        <Link href={offer?.category?.platform?.slug ? `/services/${offer.category.platform.slug}` : "/services/instagram"}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-6 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to services
        </Link>

        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Complete Your Order</h1>
        <p className="text-gray-500 text-sm mb-7">Delivery starts within 60 seconds of payment confirmation.</p>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
        ) : !offer ? (
          <div className="text-center py-16 text-gray-500">Offer not found.</div>
        ) : (
          <div className="space-y-4">
            {/* Offer summary card */}
            <div className="p-5 rounded-2xl bg-white border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h2 className="font-bold text-gray-900 text-base mb-1 leading-snug">{offer.title}</h2>
                  {offer.description && (
                    <p className="text-xs text-gray-500 leading-relaxed mb-3">{offer.description}</p>
                  )}
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span>Min: <strong className="text-gray-800">{offer.minQuantity.toLocaleString()}</strong></span>
                    <span>Max: <strong className="text-gray-800">{offer.maxQuantity.toLocaleString()}</strong></span>
                    <span className="font-bold text-primary">${Number(offer.retailPricePerK).toFixed(2)}/1K</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-full shrink-0">
                  <Zap className="w-3 h-3" /> Instant
                </span>
              </div>
            </div>

            {/* Order form */}
            <div className="p-6 rounded-2xl bg-white border border-gray-200 shadow-sm">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField
                    control={form.control}
                    name="buyerEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Email Address</FormLabel>
                        <FormControl>
                          <Input placeholder="you@example.com" type="email" autoComplete="email"
                            className="rounded-xl border-gray-200 bg-gray-50 focus:bg-white" {...field} />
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
                        <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                          Social Media Username
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="@yourhandle" className="rounded-xl border-gray-200 bg-gray-50 focus:bg-white" {...field} />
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
                        <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Quantity</FormLabel>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {QUICK_QTY.filter(q => q >= offer.minQuantity && q <= offer.maxQuantity).map(q => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => form.setValue("quantity", q)}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                                Number(field.value) === q
                                  ? "bg-primary text-white shadow-sm"
                                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                              }`}
                            >
                              {q >= 1000 ? `${q / 1000}K` : q}
                            </button>
                          ))}
                        </div>
                        <FormControl>
                          <Input type="number" min={offer.minQuantity} max={offer.maxQuantity} step={100}
                            className="rounded-xl border-gray-200 bg-gray-50 focus:bg-white" {...field} />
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
                        <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Payment Method</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="rounded-xl border-gray-200 bg-gray-50">
                              <SelectValue placeholder="Select how you'd like to pay" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {GATEWAYS.map(g => (
                              <SelectItem key={g.value} value={g.value}>
                                <span className="flex flex-col">
                                  <span className="font-semibold text-gray-900">{g.label}</span>
                                  <span className="text-xs text-gray-400">{g.desc}</span>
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
                  <div className="rounded-2xl bg-gray-50 border border-gray-200 p-4 space-y-2">
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>Price per 1,000</span>
                      <span className="font-medium text-gray-700">${Number(offer.retailPricePerK).toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>Quantity</span>
                      <span className="font-medium text-gray-700">{watchQuantity.toLocaleString()}</span>
                    </div>
                    <div className="border-t border-gray-200 pt-3 flex items-center justify-between">
                      <span className="font-bold text-gray-900">Total</span>
                      <span className="text-2xl font-extrabold text-primary">${total}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={createOrder.isPending}
                    className="w-full flex items-center justify-center gap-2 text-sm font-bold py-4 rounded-full bg-primary text-white hover:bg-primary/90 transition-all shadow-md shadow-indigo-200/60 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {createOrder.isPending ? (
                      "Placing Order…"
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        Pay ${total} Securely
                      </>
                    )}
                  </button>
                </form>
              </Form>
            </div>

            {/* Trust row */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: ShieldCheck, text: "No password required" },
                { icon: Zap, text: "Instant start after payment" },
                { icon: CheckCircle2, text: "30-day refill guarantee" },
                { icon: Lock, text: "Encrypted payment" },
              ].map(({ icon: Ic, text }) => (
                <div key={text} className="flex items-center gap-2 text-xs text-gray-500 font-medium">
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
