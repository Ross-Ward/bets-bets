/**
 * API route for fetching available sports from The Odds API.
 */

import { NextResponse } from "next/server";

const ODDS_API_KEY = process.env.ODDS_API_KEY;
const ODDS_API_BASE = "https://api.the-odds-api.com/v4";

// Cache sports for 1 hour since they rarely change
const CACHE_DURATION = 3600;
let sportsCache: { data: OddsAPISport[]; timestamp: number } | null = null;

export interface OddsAPISport {
  key: string;
  group: string;
  title: string;
  description: string;
  active: boolean;
  has_outrights: boolean;
}

/**
 * GET handler for fetching available sports.
 */
export async function GET() {
  if (!ODDS_API_KEY) {
    // Return default sports if no API key
    return NextResponse.json({
      sports: getDefaultSports(),
      message: "ODDS_API_KEY not configured. Using default sports list.",
    });
  }

  // Check cache
  if (sportsCache && Date.now() - sportsCache.timestamp < CACHE_DURATION * 1000) {
    return NextResponse.json({ sports: sportsCache.data });
  }

  try {
    const response = await fetch(
      `${ODDS_API_BASE}/sports?apiKey=${ODDS_API_KEY}`,
      { next: { revalidate: CACHE_DURATION } }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Sports API error:", errorText);
      return NextResponse.json({
        sports: getDefaultSports(),
        error: "Failed to fetch from API, using defaults",
      });
    }

    const sports: OddsAPISport[] = await response.json();
    
    // Filter to only active sports
    const activeSports = sports.filter((s) => s.active);

    sportsCache = { data: activeSports, timestamp: Date.now() };

    return NextResponse.json({ sports: activeSports });
  } catch (error) {
    console.error("Error fetching sports:", error);
    return NextResponse.json({
      sports: getDefaultSports(),
      error: String(error),
    });
  }
}

/**
 * Default sports list when API is unavailable.
 */
function getDefaultSports(): OddsAPISport[] {
  return [
    { key: "soccer_epl", group: "Soccer", title: "EPL", description: "English Premier League", active: true, has_outrights: false },
    { key: "soccer_spain_la_liga", group: "Soccer", title: "La Liga", description: "Spanish La Liga", active: true, has_outrights: false },
    { key: "soccer_germany_bundesliga", group: "Soccer", title: "Bundesliga", description: "German Bundesliga", active: true, has_outrights: false },
    { key: "soccer_italy_serie_a", group: "Soccer", title: "Serie A", description: "Italian Serie A", active: true, has_outrights: false },
    { key: "soccer_uefa_champs_league", group: "Soccer", title: "Champions League", description: "UEFA Champions League", active: true, has_outrights: false },
    { key: "basketball_nba", group: "Basketball", title: "NBA", description: "US Basketball", active: true, has_outrights: false },
    { key: "basketball_euroleague", group: "Basketball", title: "Euroleague", description: "European Basketball", active: true, has_outrights: false },
    { key: "americanfootball_nfl", group: "American Football", title: "NFL", description: "US Football", active: true, has_outrights: false },
    { key: "icehockey_nhl", group: "Ice Hockey", title: "NHL", description: "US Hockey", active: true, has_outrights: false },
    { key: "baseball_mlb", group: "Baseball", title: "MLB", description: "Major League Baseball", active: true, has_outrights: false },
    { key: "tennis_atp_aus_open", group: "Tennis", title: "ATP Australian Open", description: "Australian Open", active: true, has_outrights: false },
    { key: "mma_mixed_martial_arts", group: "MMA", title: "MMA", description: "Mixed Martial Arts", active: true, has_outrights: false },
  ];
}
