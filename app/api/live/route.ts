/**
 * API route for fetching live/in-play events.
 * The Odds API doesn't have a dedicated live endpoint, so we fetch recent events
 * and filter those that have started but not ended.
 */

import { NextRequest, NextResponse } from "next/server";
import type { OddsAPIEvent } from "../odds/route";

const ODDS_API_KEY = process.env.ODDS_API_KEY;
const ODDS_API_BASE = "https://api.the-odds-api.com/v4";

// Cache for 1 minute for live data
const CACHE_DURATION = 60;
let liveCache: { data: OddsAPIEvent[]; timestamp: number } | null = null;

/**
 * GET handler for fetching live events.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const regions = searchParams.get("regions") || "us,uk,eu";

  if (!ODDS_API_KEY) {
    return NextResponse.json({
      events: [],
      message: "ODDS_API_KEY not configured.",
    });
  }

  // Check cache
  if (liveCache && Date.now() - liveCache.timestamp < CACHE_DURATION * 1000) {
    return NextResponse.json({ events: liveCache.data, cached: true });
  }

  try {
    // Fetch upcoming events (includes events about to start and recently started)
    const response = await fetch(
      `${ODDS_API_BASE}/sports/upcoming/odds?apiKey=${ODDS_API_KEY}&regions=${regions}&markets=h2h,totals&oddsFormat=decimal`,
      { next: { revalidate: CACHE_DURATION } }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch live events" },
        { status: response.status }
      );
    }

    const events: OddsAPIEvent[] = await response.json();
    const now = new Date();

    // Filter events that have started (commence_time is in the past or very soon)
    const liveEvents = events.filter((event) => {
      const commenceTime = new Date(event.commence_time);
      // Consider "live" if started within the last 3 hours (typical game duration)
      const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
      return commenceTime <= now && commenceTime >= threeHoursAgo;
    });

    liveCache = { data: liveEvents, timestamp: Date.now() };

    return NextResponse.json({
      events: liveEvents,
      remaining_requests: response.headers.get("x-requests-remaining"),
    });
  } catch (error) {
    console.error("Error fetching live events:", error);
    return NextResponse.json(
      { error: "Failed to fetch live events", details: String(error) },
      { status: 500 }
    );
  }
}
