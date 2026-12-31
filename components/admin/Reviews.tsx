"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import type { AdminReview, ReviewState } from "@/config/admin";
import { cn } from "@/lib/utils";
import { useAdmin, useToast } from "@/store/admin";
import { Card, Empty, PageHead, Segments } from "./parts";

const labels: Record<ReviewState, string> = { pending: "Waiting", published: "Published", hidden: "Hidden" };

export function AdminReviews() {
  const { reviews, products, setReview } = useAdmin();
  const show = useToast((s) => s.show);
  const [tab, setTab] = useState<ReviewState>("pending");
  const list = reviews.filter((r) => r.state === tab);
  const move = (r: AdminReview, state: ReviewState) => {
    setReview(r.id, state);
    show(state === "published" ? "Review published" : "Review hidden", () => setReview(r.id, r.state));
  };
  return (
    <>
      <PageHead title="Reviews">
        <Segments label="Filter reviews" value={tab} onChange={setTab} options={(Object.keys(labels) as ReviewState[]).map((s) => ({ value: s, label: labels[s], count: reviews.filter((r) => r.state === s).length }))} />
      </PageHead>
      {list.length === 0 ? (
        <Card>
          <Empty title={tab === "pending" ? "All caught up" : `No ${labels[tab].toLowerCase()} reviews`} copy={tab === "pending" ? "New reviews will wait here for your approval." : "Reviews you move here will show up in this list."} />
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:gap-5">
          {list.map((r) => {
            const product = products.find((p) => p.slug === r.slug);
            return (
              <li key={r.id} className="flex flex-col rounded-[1.75rem] bg-white p-5 md:p-6">
                <p className="flex gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} size={20} strokeWidth={2.2} className={cn("text-plum", i < r.rating && "fill-mango")} />
                  ))}
                </p>
                <blockquote className="title mt-4 text-2xl leading-tight">&ldquo;{r.quote}&rdquo;</blockquote>
                <p className="mt-3 mb-5">
                  {r.name}
                  {product && ` on ${product.name}`}
                </p>
                <div className="mt-auto flex gap-2">
                  {r.state !== "published" && (
                    <button type="button" onClick={() => move(r, "published")} className="btn btn-sm btn-grape">
                      Publish
                    </button>
                  )}
                  {r.state !== "hidden" && (
                    <button type="button" onClick={() => move(r, "hidden")} className="btn btn-sm btn-line">
                      Hide
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
