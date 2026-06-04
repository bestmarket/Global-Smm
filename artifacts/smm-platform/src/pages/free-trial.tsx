import { useClaimFreeTrial } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Zap, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <div className="min-h-screen bg-background">
      <PublicNav />
      <div className="max-w-md mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4 glow-indigo-sm">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold mb-2">10 Free Followers</h1>
          <p className="text-sm text-muted-foreground">
            Experience the platform. No payment required. One trial per account — powered by our live delivery engine.
          </p>
        </div>

        {result ? (
          <div className={`p-6 rounded-xl border text-center ${
            result.success
              ? "border-green-500/20 bg-green-500/5"
              : "border-red-500/20 bg-red-500/5"
          }`}>
            {result.success ? (
              <CheckCircle2 className="w-10 h-10 text-green-400 mx-auto mb-3" />
            ) : (
              <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
            )}
            <p className="text-sm text-foreground font-medium mb-1">
              {result.success ? "Trial Activated" : "Trial Unavailable"}
            </p>
            <p className="text-xs text-muted-foreground">{result.message}</p>
            {!result.success && (
              <button
                onClick={() => setResult(null)}
                className="mt-4 text-xs text-primary hover:underline"
                data-testid="button-retry"
              >
                Try again
              </button>
            )}
          </div>
        ) : (
          <div className="p-6 rounded-xl border border-white/5 bg-card">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="platform"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Platform</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-platform">
                            <SelectValue placeholder="Select platform" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {["instagram", "youtube", "tiktok", "twitter", "facebook"].map(p => (
                            <SelectItem key={p} value={p} className="capitalize">{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>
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
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Username</FormLabel>
                      <FormControl>
                        <Input placeholder="@yourhandle" {...field} data-testid="input-username" />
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
                      <FormLabel className="text-xs text-muted-foreground uppercase tracking-wide">Email <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                      <FormControl>
                        <Input placeholder="you@example.com" type="email" {...field} data-testid="input-email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full gap-2 glow-indigo-sm"
                  disabled={claim.isPending}
                  data-testid="button-claim"
                >
                  <Zap className="w-4 h-4" />
                  {claim.isPending ? "Activating..." : "Claim 10 Free Followers"}
                </Button>
              </form>
            </Form>
          </div>
        )}
      </div>
    </div>
  );
}
