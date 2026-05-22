"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchEventsBySport, fetchEventById, fetchLiveEvents } from "@/lib/api";
import type { Event } from "@/types";

/**
 * Hook to fetch events by sport with React Query.
 */
export function useEventsBySport(sportId: string, leagueId?: string) {
  return useQuery<Event[]>({
    queryKey: ["events", sportId, leagueId],
    queryFn: () => fetchEventsBySport(sportId, leagueId),
  });
}

/**
 * Hook to fetch a single event by ID.
 */
export function useEvent(eventId: string) {
  return useQuery<Event | null>({
    queryKey: ["event", eventId],
    queryFn: () => fetchEventById(eventId),
    enabled: !!eventId,
  });
}

/**
 * Hook to fetch live events.
 */
export function useLiveEvents() {
  return useQuery<Event[]>({
    queryKey: ["events", "live"],
    queryFn: fetchLiveEvents,
    refetchInterval: 30000, // Refetch every 30 seconds for live events
  });
}

