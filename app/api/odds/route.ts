/**
 * API route for fetching live odds from The Odds API.
 * Provides real-time betting odds from multiple bookmakers.
 */

import { NextRequest, NextResponse } from "next/server";

const ODDS_API_KEY = process.env.ODDS_API_KEY;
const ODDS_API_BASE = "https://api.the-odds-api.com/v4";

// Reason: Cache responses for 2 minutes to avoid hitting API rate limits
const CACHE_DURATION = 120; // seconds
const cache = new Map<string, { data: unknown; timestamp: number }>();

export interface OddsAPIEvent {
  id: string;
  sport_key: string;
  sport_title: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmakers: OddsAPIBookmaker[];
}

export interface OddsAPIBookmaker {
  key: string;
  title: string;
  last_update: string;
  markets: OddsAPIMarket[];
}

export interface OddsAPIMarket {
  key: string;
  last_update: string;
  outcomes: OddsAPIOutcome[];
}

export interface OddsAPIOutcome {
  name: string;
  price: number;
  point?: number;
}

/**
 * Get cached data if still valid.
 */
function getCached(key: string): unknown | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION * 1000) {
    return cached.data;
  }
  return null;
}

/**
 * Set cache data.
 */
function setCache(key: string, data: unknown): void {
  cache.set(key, { data, timestamp: Date.now() });
}

/**
 * GET handler for fetching odds.
 * Query params:
 * - sport: Sport key (e.g., soccer_epl, basketball_nba)
 * - regions: Comma-separated regions (us, uk, eu, au)
 * - markets: Comma-separated markets (h2h, spreads, totals)
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sport = searchParams.get("sport") || "upcoming";
  const regions = searchParams.get("regions") || "us,uk,eu";
  const markets = searchParams.get("markets") || "h2h,totals";

  if (!ODDS_API_KEY) {
    // Return mock data if no API key configured
    return NextResponse.json({
      events: [],
      message: "ODDS_API_KEY not configured. Using mock data.",
      remaining_requests: 0,
    });
  }

  const cacheKey = `odds-${sport}-${regions}-${markets}`;
  const cached = getCached(cacheKey);

  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    let url: string;

    if (sport === "upcoming") {
      // Fetch upcoming events across all sports
      url = `${ODDS_API_BASE}/sports/upcoming/odds?apiKey=${ODDS_API_KEY}&regions=${regions}&markets=${markets}&oddsFormat=decimal`;
    } else {
      url = `${ODDS_API_BASE}/sports/${sport}/odds?apiKey=${ODDS_API_KEY}&regions=${regions}&markets=${markets}&oddsFormat=decimal`;
    }

    const response = await fetch(url, {
      next: { revalidate: CACHE_DURATION },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Odds API error:", errorText);
      return NextResponse.json(
        { error: "Failed to fetch odds", details: errorText },
        { status: response.status }
      );
    }

    const events: OddsAPIEvent[] = await response.json();
    const remainingRequests = response.headers.get("x-requests-remaining");

    const result = {
      events,
      remaining_requests: remainingRequests ? parseInt(remainingRequests) : null,
    };

    setCache(cacheKey, result);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching odds:", error);
    return NextResponse.json(
      { error: "Failed to fetch odds", details: String(error) },
      { status: 500 }
    );
  }
}
