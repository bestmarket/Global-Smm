import {
  useListReviewsAdmin, getListReviewsAdminQueryKey,
  useUpdateReview, useDeleteReview,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Star, CheckCircle2, Trash2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export default function AdminReviews() {
  const qc = useQueryClient();
  const { data: reviews, isLoading } = useListReviewsAdmin({
    query: { queryKey: getListReviewsAdminQueryKey() },
  });

  const updateReview = useUpdateReview({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListReviewsAdminQueryKey() }),
    },
  });

  const deleteReview = useDeleteReview({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListReviewsAdminQueryKey() }),
    },
  });

  const [filter, setFilter] = useState<"all" | "pending" | "approved">("pending");

  const filtered = (reviews ?? []).filter(r => {
    if (filter === "pending") return !r.approved;
    if (filter === "approved") return r.approved;
    return true;
  });

  const pendingCount = (reviews ?? []).filter(r => !r.approved).length;

  return (
    <div className="p-6 sm:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold">Reviews</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Approve, verify, or delete customer reviews.</p>
        </div>
        {pendingCount > 0 && (
          <Badge className="bg-amber-500 text-white">{pendingCount} pending</Badge>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {(["pending", "approved", "all"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === f
                ? "bg-primary text-white"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Star className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No {filter === "all" ? "" : filter} reviews.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(review => (
            <div
              key={review.id}
              className={`p-5 rounded-xl border bg-card flex gap-4 ${
                review.approved ? "border-border" : "border-amber-500/30 bg-amber-500/5"
              }`}
            >
              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                {review.avatarInitials ?? review.name.slice(0, 2).toUpperCase()}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-semibold text-sm">{review.name}</span>
                  <span className="text-muted-foreground text-xs">{review.handle}</span>
                  <span className="text-xs text-muted-foreground capitalize border border-border px-2 py-0.5 rounded-full">
                    {review.platform}
                  </span>
                  {review.verified && (
                    <span className="inline-flex items-center gap-1 text-xs text-sky-500">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  )}
                  {!review.approved && (
                    <span className="text-xs font-medium text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                      Pending
                    </span>
                  )}
                </div>

                {/* Stars */}
                <div className="flex items-center gap-0.5 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3 h-3 ${i < review.rating ? "text-amber-400 fill-amber-400" : "text-muted"}`} />
                  ))}
                  <span className="text-xs text-muted-foreground ml-1">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">"{review.body}"</p>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 shrink-0">
                <button
                  onClick={() => updateReview.mutate({ id: review.id, data: { approved: !review.approved } })}
                  title={review.approved ? "Unpublish" : "Approve & publish"}
                  className={`p-2 rounded-lg transition-colors ${
                    review.approved
                      ? "text-emerald-600 bg-emerald-50 hover:bg-emerald-100"
                      : "text-gray-400 bg-gray-100 hover:bg-emerald-50 hover:text-emerald-600"
                  }`}
                >
                  {review.approved ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => updateReview.mutate({ id: review.id, data: { verified: !review.verified } })}
                  title={review.verified ? "Remove verified badge" : "Mark as verified"}
                  className={`p-2 rounded-lg transition-colors ${
                    review.verified
                      ? "text-sky-600 bg-sky-50 hover:bg-sky-100"
                      : "text-gray-400 bg-gray-100 hover:bg-sky-50 hover:text-sky-600"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this review?")) {
                      deleteReview.mutate({ id: review.id });
                    }
                  }}
                  title="Delete"
                  className="p-2 rounded-lg text-gray-400 bg-gray-100 hover:bg-red-50 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
