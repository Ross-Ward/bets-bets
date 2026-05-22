/**
 * API functions for fetching odds and sports data.
 * Fetches real data from The Odds API with fallback to mock data.
 */

import type {
  Bookmaker,
  Event,
  League,
  Market,
  OddsComparison,
  Sport,
  DroppingOdds,
  SureBet,
} from "@/types";
import {
  transformEvent,
  groupSportsToLeagues,
  extractBookmakers,
  type OddsAPIEvent,
  type OddsAPISport,
} from "@/lib/odds-api";
import { mockBookmakers, mockSports, mockEvents, mockLeagues } from "@/lib/mock-data";

// API base URL - uses internal API routes which handle caching and transformation
const API_BASE = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// In-memory cache for server-side data fetching
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache: Record<string, CacheEntry<unknown>> = {};
const CACHE_TTL = 2 * 60 * 1000; // 2 minutes

/**
 * Get cached data or fetch fresh.
 */
function getCached<T>(key: string): T | null {
  const entry = cache[key];
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.data as T;
  }
  return null;
}

/**
 * Set cache entry.
 */
function setCache<T>(key: string, data: T): void {
  cache[key] = { data, timestamp: Date.now() };
}

/**
 * Check if we should use real API (API key is set).
 */
function shouldUseRealAPI(): boolean {
  return !!process.env.ODDS_API_KEY;
}

/**
 * Fetch from The Odds API directly (server-side).
 */
async function fetchFromOddsAPI<T>(endpoint: string): Promise<T | null> {
  const apiKey = process.env.ODDS_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch(
      `https://api.the-odds-api.com/v4${endpoint}${endpoint.includes("?") ? "&" : "?"}apiKey=${apiKey}`,
      { next: { revalidate: 120 } }
    );

    if (!response.ok) {
      console.error(`Odds API error: ${response.status}`);
      return null;
    }

    return response.json();
  } catch (error) {
    console.error("Failed to fetch from Odds API:", error);
    return null;
  }
}

/**
 * Fetch all available sports.
 */
export async function fetchSports(): Promise<Sport[]> {
  const cacheKey = "sports";
  const cached = getCached<Sport[]>(cacheKey);
  if (cached) return cached;

  if (shouldUseRealAPI()) {
    const apiSports = await fetchFromOddsAPI<OddsAPISport[]>("/sports");
    if (apiSports && apiSports.length > 0) {
      const { sports } = groupSportsToLeagues(apiSports.filter((s) => s.active));
      setCache(cacheKey, sports);
      return sports;
    }
  }

  return mockSports;
}

/**
 * Fetch a specific sport by slug.
 */
export async function fetchSportBySlug(slug: string): Promise<Sport | null> {
  const sports = await fetchSports();
  return sports.find((sport) => sport.slug === slug) ?? null;
}

/**
 * Fetch leagues for a specific sport.
 */
export async function fetchLeaguesBySport(sportId: string): Promise<League[]> {
  const cacheKey = `leagues-${sportId}`;
  const cached = getCached<League[]>(cacheKey);
  if (cached) return cached;

  if (shouldUseRealAPI()) {
    const apiSports = await fetchFromOddsAPI<OddsAPISport[]>("/sports");
    if (apiSports && apiSports.length > 0) {
      const { leagues } = groupSportsToLeagues(apiSports.filter((s) => s.active));
      const sportLeagues = leagues.filter((l) => l.sportId === sportId);
      setCache(cacheKey, sportLeagues);
      return sportLeagues;
    }
  }

  return mockLeagues.filter((league) => league.sportId === sportId);
}

/**
 * Get sport key for API based on internal sportId.
 */
function getSportKeysForSport(sportId: string): string[] {
  const sportKeyMap: Record<string, string[]> = {
    football: [
      "soccer_epl",
      "soccer_spain_la_liga",
      "soccer_germany_bundesliga",
      "soccer_italy_serie_a",
      "soccer_france_ligue_one",
      "soccer_uefa_champs_league",
      "soccer_uefa_europa_league",
    ],
    basketball: ["basketball_nba", "basketball_euroleague", "basketball_ncaab"],
    "american-football": ["americanfootball_nfl", "americanfootball_ncaaf"],
    hockey: ["icehockey_nhl"],
    baseball: ["baseball_mlb"],
    tennis: ["tennis_atp_aus_open", "tennis_wta_aus_open"],
    mma: ["mma_mixed_martial_arts"],
  };

  return sportKeyMap[sportId] || [];
}

/**
 * Fetch events for a specific sport.
 */
export async function fetchEventsBySport(
  sportId: string,
  leagueId?: string
): Promise<Event[]> {
  const cacheKey = `events-${sportId}-${leagueId || "all"}`;
  const cached = getCached<Event[]>(cacheKey);
  if (cached) return cached;

  if (shouldUseRealAPI()) {
    const sportKeys = leagueId ? [leagueId] : getSportKeysForSport(sportId);
    const allEvents: Event[] = [];

    // Fetch events for each sport key
    for (const sportKey of sportKeys) {
      const apiEvents = await fetchFromOddsAPI<OddsAPIEvent[]>(
        `/sports/${sportKey}/odds?regions=us,uk,eu&markets=h2h,totals&oddsFormat=decimal`
      );

      if (apiEvents && apiEvents.length > 0) {
        const events = apiEvents.map(transformEvent);
        allEvents.push(...events);
      }
    }

    if (allEvents.length > 0) {
      // Sort by start time
      allEvents.sort((a, b) => 
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
      setCache(cacheKey, allEvents);
      return allEvents;
    }
  }

  // Fallback to mock data
  let events = mockEvents.filter((event) => event.sportId === sportId);
  if (leagueId) {
    events = events.filter((event) => event.leagueId === leagueId);
  }
  return events;
}

/**
 * Fetch a specific event by ID.
 */
export async function fetchEventById(eventId: string): Promise<Event | null> {
  const cacheKey = `event-${eventId}`;
  const cached = getCached<Event | null>(cacheKey);
  if (cached !== null) return cached;

  if (shouldUseRealAPI()) {
    // The Odds API doesn't have a single event endpoint,
    // so we need to fetch from upcoming and find the event
    const apiEvents = await fetchFromOddsAPI<OddsAPIEvent[]>(
      "/sports/upcoming/odds?regions=us,uk,eu&markets=h2h,totals,spreads&oddsFormat=decimal"
    );

    if (apiEvents) {
      const apiEvent = apiEvents.find((e) => e.id === eventId);
      if (apiEvent) {
        const event = transformEvent(apiEvent);
        setCache(cacheKey, event);
        return event;
      }
    }
  }

  return mockEvents.find((event) => event.id === eventId) ?? null;
}

/**
 * Fetch live events.
 */
export async function fetchLiveEvents(): Promise<Event[]> {
  const cacheKey = "live-events";
  const cached = getCached<Event[]>(cacheKey);
  if (cached) return cached;

  if (shouldUseRealAPI()) {
    const apiEvents = await fetchFromOddsAPI<OddsAPIEvent[]>(
      "/sports/upcoming/odds?regions=us,uk,eu&markets=h2h,totals&oddsFormat=decimal"
    );

    if (apiEvents) {
      const now = new Date();
      const events = apiEvents
        .map(transformEvent)
        .filter((event) => {
          const commenceTime = new Date(event.startTime);
          // Consider "live" if started within the last 3 hours
          const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
          return commenceTime <= now && commenceTime >= threeHoursAgo;
        });

      setCache(cacheKey, events);
      return events;
    }
  }

  return mockEvents.filter((event) => event.isLive);
}

/**
 * Fetch upcoming events (next 24 hours).
 */
export async function fetchUpcomingEvents(limit?: number): Promise<Event[]> {
  const cacheKey = `upcoming-${limit || "all"}`;
  const cached = getCached<Event[]>(cacheKey);
  if (cached) return cached;

  if (shouldUseRealAPI()) {
    const apiEvents = await fetchFromOddsAPI<OddsAPIEvent[]>(
      "/sports/upcoming/odds?regions=us,uk,eu&markets=h2h,totals&oddsFormat=decimal"
    );

    if (apiEvents && apiEvents.length > 0) {
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      let events = apiEvents
        .map(transformEvent)
        .filter((event) => {
          const eventTime = new Date(event.startTime);
          return eventTime > now && eventTime <= tomorrow && !event.isLive;
        })
        .sort((a, b) => 
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        );

      if (limit) {
        events = events.slice(0, limit);
      }

      setCache(cacheKey, events);
      return events;
    }
  }

  // Fallback to mock data
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  let events = mockEvents.filter((event) => {
    const eventTime = new Date(event.startTime);
    return eventTime > now && eventTime <= tomorrow && !event.isLive;
  });

  events.sort((a, b) => 
    new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  if (limit) {
    events = events.slice(0, limit);
  }

  return events;
}

/**
 * Fetch featured events (popular upcoming matches).
 */
export async function fetchFeaturedEvents(limit = 5): Promise<Event[]> {
  const cacheKey = `featured-${limit}`;
  const cached = getCached<Event[]>(cacheKey);
  if (cached) return cached;

  if (shouldUseRealAPI()) {
    // Fetch from popular leagues
    const popularLeagues = [
      "soccer_epl",
      "soccer_spain_la_liga",
      "soccer_uefa_champs_league",
      "basketball_nba",
      "americanfootball_nfl",
    ];

    const allEvents: Event[] = [];

    for (const leagueKey of popularLeagues.slice(0, 3)) {
      const apiEvents = await fetchFromOddsAPI<OddsAPIEvent[]>(
        `/sports/${leagueKey}/odds?regions=us,uk,eu&markets=h2h,totals&oddsFormat=decimal`
      );

      if (apiEvents) {
        allEvents.push(...apiEvents.map(transformEvent));
      }
    }

    if (allEvents.length > 0) {
      const now = new Date();
      const featured = allEvents
        .filter((e) => new Date(e.startTime) > now)
        .sort((a, b) => 
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        )
        .slice(0, limit);

      setCache(cacheKey, featured);
      return featured;
    }
  }

  // Fallback
  const upcoming = await fetchUpcomingEvents(limit * 2);
  return upcoming.slice(0, limit);
}

/**
 * Fetch odds comparison for a specific event and market.
 */
export async function fetchOddsComparison(
  eventId: string,
  marketKey: string
): Promise<OddsComparison | null> {
  const event = await fetchEventById(eventId);
  if (!event) return null;

  const market = event.markets.find((m) => m.key === marketKey);
  if (!market) return null;

  // Group outcomes by name to create comparison
  const outcomeGroups: Record<string, { bookmakerId: string; bookmakerName: string; odds: number; isBest: boolean }[]> = {};

  market.outcomes.forEach((outcome) => {
    if (!outcomeGroups[outcome.name]) {
      outcomeGroups[outcome.name] = [];
    }

    const bookmaker = event.bookmakers.find((b) => b.id === outcome.bookmakerId);
    outcomeGroups[outcome.name].push({
      bookmakerId: outcome.bookmakerId,
      bookmakerName: bookmaker?.name || outcome.bookmakerId,
      odds: outcome.odds,
      isBest: outcome.isBest,
    });
  });

  const comparison: OddsComparison = {
    eventId,
    marketKey,
    outcomes: Object.entries(outcomeGroups).map(([name, bookmakers]) => ({
      name,
      bookmakers,
    })),
  };

  return comparison;
}

/**
 * Fetch dropping odds for an event.
 * Note: Real dropping odds requires historical data tracking.
 * For now, we simulate based on current odds.
 */
export async function fetchDroppingOdds(eventId: string): Promise<DroppingOdds[]> {
  const event = await fetchEventById(eventId);
  if (!event) return [];

  const droppingOdds: DroppingOdds[] = [];

  // Reason: Real dropping odds would require historical data.
  // Simulating significant odds movements for demonstration.
  event.markets.forEach((market) => {
    market.outcomes.forEach((outcome) => {
      // Simulate 15% chance of odds having dropped
      if (Math.random() < 0.15) {
        const previousOdds = outcome.odds * (1 + Math.random() * 0.25);
        const changePercent = ((previousOdds - outcome.odds) / previousOdds) * 100;

        droppingOdds.push({
          eventId,
          marketKey: market.key,
          outcomeName: outcome.name,
          bookmakerId: outcome.bookmakerId,
          previousOdds: Number(previousOdds.toFixed(2)),
          currentOdds: outcome.odds,
          changePercent: Number(changePercent.toFixed(2)),
          timestamp: new Date().toISOString(),
        });
      }
    });
  });

  return droppingOdds;
}

/**
 * Fetch sure bets (arbitrage opportunities).
 * Calculates real arbitrage opportunities from current odds.
 */
export async function fetchSureBets(limit = 10): Promise<SureBet[]> {
  const sureBets: SureBet[] = [];

  // Fetch upcoming events to find arbitrage
  const events = await fetchUpcomingEvents(50);

  events.forEach((event) => {
    event.markets.forEach((market) => {
      // Group outcomes by name
      const outcomeGroups: Record<string, typeof market.outcomes> = {};
      
      market.outcomes.forEach((outcome) => {
        if (!outcomeGroups[outcome.name]) {
          outcomeGroups[outcome.name] = [];
        }
        outcomeGroups[outcome.name].push(outcome);
      });

      const outcomeNames = Object.keys(outcomeGroups);
      
      // For 2-way markets (e.g., tennis, basketball ML)
      if (outcomeNames.length === 2) {
        const [outcome1, outcome2] = outcomeNames;
        const bestOdds1 = Math.max(...outcomeGroups[outcome1].map((o) => o.odds));
        const bestOdds2 = Math.max(...outcomeGroups[outcome2].map((o) => o.odds));

        // Calculate arbitrage: sum of (1/odds) < 1 means profit
        const impliedProb = 1 / bestOdds1 + 1 / bestOdds2;
        
        if (impliedProb < 1) {
          const profitPercent = ((1 / impliedProb) - 1) * 100;
          
          sureBets.push({
            id: `surebet-${event.id}-${market.key}`,
            eventId: event.id,
            marketKey: market.key,
            profitPercent: Number(profitPercent.toFixed(2)),
            outcomes: [
              {
                name: outcome1,
                bookmakerId: outcomeGroups[outcome1].find((o) => o.odds === bestOdds1)?.bookmakerId || "",
                odds: bestOdds1,
              },
              {
                name: outcome2,
                bookmakerId: outcomeGroups[outcome2].find((o) => o.odds === bestOdds2)?.bookmakerId || "",
                odds: bestOdds2,
              },
            ],
            timestamp: new Date().toISOString(),
          });
        }
      }

      // For 3-way markets (e.g., soccer 1X2)
      if (outcomeNames.length === 3) {
        const bestOdds = outcomeNames.map((name) => 
          Math.max(...outcomeGroups[name].map((o) => o.odds))
        );

        const impliedProb = bestOdds.reduce((sum, odds) => sum + 1 / odds, 0);
        
        if (impliedProb < 1) {
          const profitPercent = ((1 / impliedProb) - 1) * 100;
          
          sureBets.push({
            id: `surebet-${event.id}-${market.key}`,
            eventId: event.id,
            marketKey: market.key,
            profitPercent: Number(profitPercent.toFixed(2)),
            outcomes: outcomeNames.map((name, idx) => ({
              name,
              bookmakerId: outcomeGroups[name].find((o) => o.odds === bestOdds[idx])?.bookmakerId || "",
              odds: bestOdds[idx],
            })),
            timestamp: new Date().toISOString(),
          });
        }
      }
    });
  });

  // Sort by profit and return top results
  return sureBets
    .sort((a, b) => b.profitPercent - a.profitPercent)
    .slice(0, limit);
}

/**
 * Fetch all bookmakers.
 */
export async function fetchBookmakers(): Promise<Bookmaker[]> {
  const events = await fetchUpcomingEvents(20);
  
  if (events.length > 0) {
    return extractBookmakers(events);
  }

  return mockBookmakers;
}

