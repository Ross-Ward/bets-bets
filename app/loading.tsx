import { EventCardSkeleton } from "@/components/loading-skeleton";

export default function Loading() {
  return (
    <div className="container py-8 space-y-12">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <div className="h-12 w-3/4 mx-auto bg-muted animate-pulse rounded" />
          <div className="h-6 w-1/2 mx-auto bg-muted animate-pulse rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

