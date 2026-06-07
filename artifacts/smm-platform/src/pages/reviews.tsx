import { useState } from "react";
import { Link } from "wouter";
import {
  useListReviews, getListReviewsQueryKey,
  useCreateReview,
} from "@workspace/api-client-react";
import { Star, CheckCircle2, ChevronLeft, ChevronRight, ArrowRight, Pen } from "lucide-react";
import { SiInstagram, SiYoutube, SiTiktok, SiX, SiFacebook } from "react-icons/si";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import SeoHead from "@/components/seo-head";
import PublicNav from "@/components/public-nav";
import { useToast } from "@/hooks/use-toast";

const PLATFORMS = [
  { value: "all", label: "All Platforms" },
  { value: "instagram", label: "Instagram", Icon: SiInstagram, color: "text-pink-500" },
  { value: "youtube", label: "YouTube", Icon: SiYoutube, color: "text-red-500" },
  { value: "tiktok", label: "TikTok", Icon: SiTiktok, color: "text-slate-700" },
  { value: "twitter", label: "X / Twitter", Icon: SiX, color: "text-slate-600" },
  { value: "facebook", label: "Facebook", Icon: SiFacebook, color: "text-blue-600" },
];

const AVATAR_COLORS = [
  "bg-pink-100 text-pink-700",
  "bg-red-100 text-red-700",
  "bg-purple-100 text-purple-700",
  "bg-emerald-100 text-emerald-700",
  "bg-indigo-100 text-indigo-700",
  "bg-amber-100 text-amber-700",
  "bg-cyan-100 text-cyan-700",
  "bg-sky-100 text-sky-700",
];

function avatarColor(id: number) {
  return AVATAR_COLORS[id % AVATAR_COLORS.length];
}

function platformIcon(platform: string) {
  const p = PLATFORMS.find(x => x.value === platform.toLowerCase());
  if (!p || !("Icon" in p) || !p.Icon) return null;
  const Icon = p.Icon;
  return <Icon className={`w-3 h-3 ${(p as any).color}`} />;
}

const schema = z.object({
  name: z.string().min(2, "Enter your name"),
  handle: z.string().min(2, "Enter your username or handle"),
  platform: z.string().min(1, "Select a platform"),
  rating: z.coerce.number().min(1).max(5).default(5),
  body: z.string().min(20, "Review must be at least 20 characters"),
});

type FormData = z.infer<typeof schema>;

function StarSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
        >
          <Star
            className={`w-6 h-6 transition-colors ${
              n <= (hovered || value) ? "text-amber-400 fill-amber-400" : "text-gray-200"
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-sm font-semibold text-gray-600">{value}/5</span>
    </div>
  );
}

function SubmitForm({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const create = useCreateReview({
    mutation: {
      onSuccess: () => {
        setSubmitted(true);
        onSuccess();
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to submit review. Please try again.", variant: "destructive" });
      },
    },
  });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", handle: "", platform: "", rating: 5, body: "" },
  });

  const ratingValue = form.watch("rating") as number;

  if (submitted) {
    return (
      <div className="text-center py-8">
        <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-emerald-500" />
        </div>
        <h3 className="font-bold text-gray-900 mb-1">Thank you for your review!</h3>
        <p className="text-sm text-gray-500">Your review is pending approval and will appear on this page shortly.</p>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(d => create.mutate({ data: d }))} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Your Name</FormLabel>
              <FormControl>
                <Input placeholder="Sarah K." className="rounded-xl border-gray-200 bg-gray-50" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="handle" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Username / Handle</FormLabel>
              <FormControl>
                <Input placeholder="@yourusername" className="rounded-xl border-gray-200 bg-gray-50" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField control={form.control} name="platform" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Platform</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="rounded-xl border-gray-200 bg-gray-50">
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="rounded-xl">
                  {PLATFORMS.filter(p => p.value !== "all").map(p => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="rating" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Rating</FormLabel>
              <FormControl>
                <div className="pt-1.5">
                  <StarSelector value={ratingValue} onChange={(v) => form.setValue("rating", v)} />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <FormField control={form.control} name="body" render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Your Review</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Share your experience with GrowthPulse. What did you order? How was the delivery? Would you recommend it?"
                className="min-h-[120px] resize-none rounded-xl border-gray-200 bg-gray-50"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <button
          type="submit"
          disabled={create.isPending}
          className="w-full py-3.5 text-sm font-bold text-white bg-primary rounded-full hover:bg-primary/90 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {create.isPending ? "Submitting..." : "Submit Review"}
        </button>
      </form>
    </Form>
  );
}

export default function ReviewsPage() {
  const [platform, setPlatform] = useState("all");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const LIMIT = 12;

  const { data, isLoading } = useListReviews(
    { page, limit: LIMIT, platform: platform === "all" ? undefined : platform },
    { query: { queryKey: getListReviewsQueryKey({ page, limit: LIMIT, platform: platform === "all" ? undefined : platform }) } }
  );

  const reviews = data?.reviews ?? [];
  const totalPages = data?.pages ?? 1;
  const total = data?.total ?? 0;

  function handlePlatformChange(p: string) {
    setPlatform(p);
    setPage(1);
  }

  return (
    <div className="min-h-screen bg-white">
      <SeoHead
        title="Customer Reviews — GrowthPulse"
        description="Read verified reviews from real GrowthPulse customers. 12,000+ five-star reviews from creators, brands, and agencies worldwide."
        keywords="growthpulse reviews, buy instagram followers reviews, smm panel reviews"
      />
      <PublicNav />

      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-50/80 via-white to-purple-50/40 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 text-center">
          <div className="flex items-center justify-center gap-1 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-6 h-6 text-amber-400 fill-amber-400" />
            ))}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
            What our customers say
          </h1>
          <p className="text-gray-500 text-base max-w-lg mx-auto mb-6 leading-relaxed">
            Thousands of creators, brands, and agencies trust GrowthPulse to grow their social presence.
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500 mb-8">
            {[
              { value: "4.9 ★", label: "Average Rating" },
              { value: "12,000+", label: "Verified Reviews" },
              { value: "500K+", label: "Happy Customers" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-xl font-extrabold text-gray-900">{value}</div>
                <div className="text-xs text-gray-400 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary border border-primary/25 bg-indigo-50 hover:bg-indigo-100 px-5 py-2.5 rounded-full transition-all"
          >
            <Pen className="w-3.5 h-3.5" />
            {showForm ? "Hide form" : "Write a Review"}
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

        {/* Submit Form */}
        {showForm && (
          <div className="mb-10 p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <h2 className="text-lg font-extrabold text-gray-900 mb-5">Share Your Experience</h2>
            <SubmitForm onSuccess={() => setShowForm(false)} />
          </div>
        )}

        {/* Platform filter */}
        <div className="flex gap-2 flex-wrap mb-8">
          {PLATFORMS.map(p => {
            const HasIcon = "Icon" in p && p.Icon;
            const Icon = HasIcon ? (p as any).Icon : null;
            return (
              <button
                key={p.value}
                onClick={() => handlePlatformChange(p.value)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  platform === p.value
                    ? "bg-primary text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Stats bar */}
        {!isLoading && total > 0 && (
          <p className="text-sm text-gray-400 mb-6 font-medium">
            Showing {reviews.length} of {total} verified reviews
            {platform !== "all" && ` for ${PLATFORMS.find(p => p.value === platform)?.label}`}
          </p>
        )}

        {/* Reviews grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(9)].map((_, i) => <Skeleton key={i} className="h-52 rounded-2xl" />)}
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-24">
            <Star className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No reviews yet for this platform.</p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-4 text-sm font-semibold text-primary hover:underline"
            >
              Be the first to leave a review →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                {/* Stars */}
                <div className="flex items-center gap-0.5 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < review.rating ? "text-amber-400 fill-amber-400" : "text-gray-200"
                      }`}
                    />
                  ))}
                  <span className="ml-1 text-xs text-gray-400">
                    {new Date(review.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                  </span>
                </div>

                {/* Body */}
                <p className="text-gray-600 text-sm leading-relaxed flex-1 mb-4">
                  "{review.body}"
                </p>

                {/* Author */}
                <div className="flex items-center gap-3 pt-3 border-t border-gray-50">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${avatarColor(review.id)}`}>
                    {review.avatarInitials ?? review.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-gray-900 truncate">{review.name}</span>
                      {review.verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0" aria-label="Verified customer" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                      <span>{review.handle}</span>
                      {platformIcon(review.platform) && (
                        <>
                          <span>·</span>
                          {platformIcon(review.platform)}
                          <span className="capitalize">{review.platform}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-12">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <div className="flex items-center gap-1">
              {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-9 h-9 rounded-full text-sm font-semibold transition-all ${
                      page === pageNum
                        ? "bg-primary text-white"
                        : "text-gray-500 hover:bg-gray-100"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              {totalPages > 7 && <span className="text-gray-400 px-1">…</span>}
            </div>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* CTA */}
        <div className="mt-16 p-8 rounded-2xl bg-gradient-to-br from-primary to-violet-600 text-center">
          <h2 className="text-2xl font-extrabold text-white mb-2">Ready to get started?</h2>
          <p className="text-indigo-100 text-sm mb-6">Join 500,000+ customers growing their social presence with GrowthPulse.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link href="/free-trial" className="bg-white text-primary font-bold px-7 py-3 rounded-full text-sm hover:bg-gray-50 transition-all">
              Try for Free
            </Link>
            <Link href="/services/instagram" className="flex items-center justify-center gap-2 border border-white/40 text-white font-semibold px-7 py-3 rounded-full text-sm hover:bg-white/10 transition-all">
              Browse Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
