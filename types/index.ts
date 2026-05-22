/**
 * Core type definitions for BetMax application.
 * All types are strictly typed with no 'any' usage.
 */

export interface Bookmaker {
  id: string;
  name: string;
  logo: string;
  affiliateUrl: string;
  isActive: boolean;
}

export interface Market {
  id: string;
  name: string;
  key: string; // e.g., "1X2", "over_under", "asian_handicap"
  outcomes: MarketOutcome[];
}

export interface MarketOutcome {
  id: string;
  name: string;
  odds: number;
  bookmakerId: string;
  isBest: boolean; // Highlight if this is the best odd
}

export interface Event {
  id: string;
  sportId: string;
  leagueId: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string; // ISO 8601 format
  status: EventStatus;
  markets: Market[];
  bookmakers: Bookmaker[];
  isLive: boolean;
  score?: {
    home: number;
    away: number;
  };
}

export type EventStatus = "scheduled" | "live" | "finished" | "postponed" | "cancelled";

export interface League {
  id: string;
  name: string;
  country: string;
  sportId: string;
  logo?: string;
  isPopular: boolean;
}

export interface Sport {
  id: string;
  name: string;
  slug: string;
  icon: string;
  isPopular: boolean;
  leagues: League[];
}

export interface OddsComparison {
  eventId: string;
  marketKey: string;
  outcomes: {
    name: string;
    bookmakers: {
      bookmakerId: string;
      bookmakerName: string;
      odds: number;
      isBest: boolean;
    }[];
  }[];
}

export interface DroppingOdds {
  eventId: string;
  marketKey: string;
  outcomeName: string;
  bookmakerId: string;
  previousOdds: number;
  currentOdds: number;
  changePercent: number;
  timestamp: string;
}

export interface SureBet {
  id: string;
  eventId: string;
  marketKey: string;
  profitPercent: number;
  outcomes: {
    name: string;
    bookmakerId: string;
    odds: number;
  }[];
  timestamp: string;
}

