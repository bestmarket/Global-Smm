import { useClaimFreeTrial } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Zap, CheckCircle2, AlertCircle, Check } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import PublicNav from "@/components/public-nav";

const schema = z.object({
  username: z.string().min(2, "Enter your username").regex(/^[a-zA-Z0-9._]{2,}$/, "Invalid username"),
  platform: z.string().min(1, "Select a platform"),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

export default function FreeTrialPage() {
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const claim = useClaimFreeTrial({
    mutation: {
      onSuccess: (data) => setResult({ success: true, message: data.message }),
      onError: (err: any) => {
        const msg = err?.response?.data?.error ?? "Trial already claimed for this account or device.";
        setResult({ success: false, message: msg });
      },
    },
  });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", platform: "", email: "" },
  });

  function onSubmit(data: FormData) {
    claim.mutate({ data: { username: data.username, platform: data.platform, email: data.email || null } });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicNav />
      <div className="max-w-md mx-auto px-4 sm:px-6 py-16">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-5 shadow-md shadow-indigo-200/60">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-2">10 Free Followers</h1>
          <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">
            Experience GrowthPulse risk-free. No payment required. One trial per account.
          </p>
        </div>

        {/* Trust bullets */}
        <div className="flex flex-col gap-2 mb-7">
          {[
            "Delivered to your account within 60 seconds",
            "No password required — completely safe",
            "No credit card needed",
          ].map(t => (
            <div key={t} className="flex items-center gap-2 text-sm text-gray-600">
              <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-emerald-600" />
              </span>
              {t}
            </div>
          ))}
        </div>

        {result ? (
          <div className={`p-6 rounded-2xl border text-center shadow-sm ${
            result.success
              ? "border-emerald-200 bg-emerald-50"
              : "border-red-200 bg-red-50"
          }`}>
            {result.success ? (
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            ) : (
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
            )}
            <p className="font-bold text-gray-900 mb-1">
              {result.success ? "Trial Activated!" : "Trial Unavailable"}
            </p>
            <p className="text-sm text-gray-500">{result.message}</p>
            {!result.success && (
              <button
                onClick={() => setResult(null)}
                className="mt-4 text-sm text-primary font-semibold hover:underline"
              >
                Try again
              </button>
            )}
          </div>
        ) : (
          <div className="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="platform"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Platform</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="rounded-xl border-gray-200 bg-gray-50">
                            <SelectValue placeholder="Select platform" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-xl">
                          {[
                            { value: "instagram", label: "Instagram" },
                            { value: "youtube", label: "YouTube" },
                            { value: "tiktok", label: "TikTok" },
                            { value: "twitter", label: "X / Twitter" },
                            { value: "facebook", label: "Facebook" },
                          ].map(p => (
                            <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">Username</FormLabel>
                      <FormControl>
                        <Input placeholder="@yourhandle"
                          className="rounded-xl border-gray-200 bg-gray-50 focus:bg-white" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                        Email <span className="text-gray-400 font-normal normal-case">(optional — for order updates)</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="you@example.com" type="email"
                          className="rounded-xl border-gray-200 bg-gray-50 focus:bg-white" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <button
                  type="submit"
                  disabled={claim.isPending}
                  className="w-full flex items-center justify-center gap-2 py-3.5 text-sm font-bold text-white bg-primary rounded-full hover:bg-primary/90 transition-all shadow-md shadow-indigo-200/60 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Zap className="w-4 h-4" />
                  {claim.isPending ? "Activating..." : "Claim 10 Free Followers"}
                </button>
              </form>
            </Form>
          </div>
        )}
      </div>
    </div>
  );
}
