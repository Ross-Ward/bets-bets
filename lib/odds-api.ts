/**
 * The Odds API integration and data transformation layer.
 * Transforms API responses to match our internal types.
 */

import type { Event, Sport, League, Market, Bookmaker } from "@/types";

// API response types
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

export interface OddsAPISport {
  key: string;
  group: string;
  title: string;
  description: string;
  active: boolean;
  has_outrights: boolean;
}

// Sport key to internal sport ID mapping
const SPORT_KEY_MAP: Record<string, { sportId: string; leagueId: string }> = {
  // Soccer/Football
  soccer_epl: { sportId: "football", leagueId: "premier-league" },
  soccer_spain_la_liga: { sportId: "football", leagueId: "la-liga" },
  soccer_germany_bundesliga: { sportId: "football", leagueId: "bundesliga" },
  soccer_italy_serie_a: { sportId: "football", leagueId: "serie-a" },
  soccer_france_ligue_one: { sportId: "football", leagueId: "ligue-1" },
  soccer_uefa_champs_league: { sportId: "football", leagueId: "champions-league" },
  soccer_uefa_europa_league: { sportId: "football", leagueId: "europa-league" },
  soccer_netherlands_eredivisie: { sportId: "football", leagueId: "eredivisie" },
  soccer_portugal_primeira_liga: { sportId: "football", leagueId: "primeira-liga" },
  soccer_brazil_campeonato: { sportId: "football", leagueId: "brasileirao" },
  soccer_usa_mls: { sportId: "football", leagueId: "mls" },
  // Basketball
  basketball_nba: { sportId: "basketball", leagueId: "nba" },
  basketball_euroleague: { sportId: "basketball", leagueId: "euroleague" },
  basketball_ncaab: { sportId: "basketball", leagueId: "ncaab" },
  // American Football
  americanfootball_nfl: { sportId: "american-football", leagueId: "nfl" },
  americanfootball_ncaaf: { sportId: "american-football", leagueId: "ncaaf" },
  // Ice Hockey
  icehockey_nhl: { sportId: "hockey", leagueId: "nhl" },
  icehockey_sweden_hockey_league: { sportId: "hockey", leagueId: "shl" },
  // Baseball
  baseball_mlb: { sportId: "baseball", leagueId: "mlb" },
  // Tennis
  tennis_atp_aus_open: { sportId: "tennis", leagueId: "atp-australian-open" },
  tennis_atp_french_open: { sportId: "tennis", leagueId: "atp-french-open" },
  tennis_atp_us_open: { sportId: "tennis", leagueId: "atp-us-open" },
  tennis_atp_wimbledon: { sportId: "tennis", leagueId: "atp-wimbledon" },
  tennis_wta_aus_open: { sportId: "tennis", leagueId: "wta-australian-open" },
  // MMA/UFC
  mma_mixed_martial_arts: { sportId: "mma", leagueId: "ufc" },
};

// Bookmaker key to internal bookmaker mapping
const BOOKMAKER_MAP: Record<string, Bookmaker> = {
  draftkings: {
    id: "draftkings",
    name: "DraftKings",
    logo: "/bookmakers/draftkings.svg",
    affiliateUrl: "https://draftkings.com",
    isActive: true,
  },
  fanduel: {
    id: "fanduel",
    name: "FanDuel",
    logo: "/bookmakers/fanduel.svg",
    affiliateUrl: "https://fanduel.com",
    isActive: true,
  },
  betmgm: {
    id: "betmgm",
    name: "BetMGM",
    logo: "/bookmakers/betmgm.svg",
    affiliateUrl: "https://betmgm.com",
    isActive: true,
  },
  caesars: {
    id: "caesars",
    name: "Caesars",
    logo: "/bookmakers/caesars.svg",
    affiliateUrl: "https://caesars.com/sportsbook-and-casino",
    isActive: true,
  },
  pointsbetus: {
    id: "pointsbetus",
    name: "PointsBet",
    logo: "/bookmakers/pointsbet.svg",
    affiliateUrl: "https://pointsbet.com",
    isActive: true,
  },
  bovada: {
    id: "bovada",
    name: "Bovada",
    logo: "/bookmakers/bovada.svg",
    affiliateUrl: "https://bovada.lv",
    isActive: true,
  },
  betonlineag: {
    id: "betonlineag",
    name: "BetOnline.ag",
    logo: "/bookmakers/betonline.svg",
    affiliateUrl: "https://betonline.ag",
    isActive: true,
  },
  mybookieag: {
    id: "mybookieag",
    name: "MyBookie",
    logo: "/bookmakers/mybookie.svg",
    affiliateUrl: "https://mybookie.ag",
    isActive: true,
  },
  williamhill_us: {
    id: "williamhill",
    name: "William Hill",
    logo: "/bookmakers/williamhill.svg",
    affiliateUrl: "https://williamhill.com",
    isActive: true,
  },
  betrivers: {
    id: "betrivers",
    name: "BetRivers",
    logo: "/bookmakers/betrivers.svg",
    affiliateUrl: "https://betrivers.com",
    isActive: true,
  },
  unibet_us: {
    id: "unibet",
    name: "Unibet",
    logo: "/bookmakers/unibet.svg",
    affiliateUrl: "https://unibet.com",
    isActive: true,
  },
  pinnacle: {
    id: "pinnacle",
    name: "Pinnacle",
    logo: "/bookmakers/pinnacle.svg",
    affiliateUrl: "https://pinnacle.com",
    isActive: true,
  },
  bet365: {
    id: "bet365",
    name: "Bet365",
    logo: "/bookmakers/bet365.svg",
    affiliateUrl: "https://bet365.com",
    isActive: true,
  },
  betway: {
    id: "betway",
    name: "Betway",
    logo: "/bookmakers/betway.svg",
    affiliateUrl: "https://betway.com",
    isActive: true,
  },
  "1xbet": {
    id: "1xbet",
    name: "1xBet",
    logo: "/bookmakers/1xbet.svg",
    affiliateUrl: "https://1xbet.com",
    isActive: true,
  },
  sport888: {
    id: "888sport",
    name: "888sport",
    logo: "/bookmakers/888sport.svg",
    affiliateUrl: "https://888sport.com",
    isActive: true,
  },
  betfair: {
    id: "betfair",
    name: "Betfair",
    logo: "/bookmakers/betfair.svg",
    affiliateUrl: "https://betfair.com",
    isActive: true,
  },
  ladbrokes_uk: {
    id: "ladbrokes",
    name: "Ladbrokes",
    logo: "/bookmakers/ladbrokes.svg",
    affiliateUrl: "https://ladbrokes.com",
    isActive: true,
  },
  coral: {
    id: "coral",
    name: "Coral",
    logo: "/bookmakers/coral.svg",
    affiliateUrl: "https://coral.co.uk",
    isActive: true,
  },
  paddypower: {
    id: "paddypower",
    name: "Paddy Power",
    logo: "/bookmakers/paddypower.svg",
    affiliateUrl: "https://paddypower.com",
    isActive: true,
  },
};

/**
 * Transform API event to internal Event format.
 */
export function transformEvent(apiEvent: OddsAPIEvent): Event {
  const mapping = SPORT_KEY_MAP[apiEvent.sport_key] || {
    sportId: apiEvent.sport_key.split("_")[0],
    leagueId: apiEvent.sport_key,
  };

  const now = new Date();
  const commenceTime = new Date(apiEvent.commence_time);
  const isLive = commenceTime <= now && commenceTime >= new Date(now.getTime() - 3 * 60 * 60 * 1000);

  // Collect all bookmakers from this event
  const bookmakers: Bookmaker[] = apiEvent.bookmakers
    .map((b) => BOOKMAKER_MAP[b.key] || createBookmaker(b.key, b.title))
    .filter((b, i, arr) => arr.findIndex((x) => x.id === b.id) === i);

  // Transform markets
  const markets = transformMarkets(apiEvent.bookmakers);

  return {
    id: apiEvent.id,
    sportId: mapping.sportId,
    leagueId: mapping.leagueId,
    homeTeam: apiEvent.home_team,
    awayTeam: apiEvent.away_team,
    startTime: apiEvent.commence_time,
    status: isLive ? "live" : "scheduled",
    markets,
    bookmakers,
    isLive,
  };
}

/**
 * Create a bookmaker from API key if not in our map.
 */
function createBookmaker(key: string, title: string): Bookmaker {
  return {
    id: key,
    name: title,
    logo: `/bookmakers/${key}.svg`,
    affiliateUrl: `https://${key.replace(/_/g, "")}.com`,
    isActive: true,
  };
}

/**
 * Transform API markets to internal Market format.
 * Aggregates odds from all bookmakers.
 */
function transformMarkets(apiBookmakers: OddsAPIBookmaker[]): Market[] {
  const marketMap: Record<string, Market> = {};

  apiBookmakers.forEach((bookmaker) => {
    bookmaker.markets.forEach((apiMarket) => {
      const marketKey = normalizeMarketKey(apiMarket.key, apiMarket.outcomes);
      const marketName = getMarketName(apiMarket.key, apiMarket.outcomes);

      if (!marketMap[marketKey]) {
        marketMap[marketKey] = {
          id: `market-${marketKey}`,
          name: marketName,
          key: marketKey,
          outcomes: [],
        };
      }

      // Add outcomes from this bookmaker
      apiMarket.outcomes.forEach((outcome) => {
        const outcomeName = normalizeOutcomeName(outcome.name, apiMarket.key);
        marketMap[marketKey].outcomes.push({
          id: `${marketKey}-${outcomeName}-${bookmaker.key}`,
          name: outcomeName,
          odds: outcome.price,
          bookmakerId: bookmaker.key,
          isBest: false, // Will be calculated after all outcomes are added
        });
      });
    });
  });

  // Calculate best odds for each outcome
  Object.values(marketMap).forEach((market) => {
    const outcomeGroups: Record<string, typeof market.outcomes> = {};
    
    market.outcomes.forEach((outcome) => {
      if (!outcomeGroups[outcome.name]) {
        outcomeGroups[outcome.name] = [];
      }
      outcomeGroups[outcome.name].push(outcome);
    });

    Object.values(outcomeGroups).forEach((outcomes) => {
      const maxOdds = Math.max(...outcomes.map((o) => o.odds));
      outcomes.forEach((outcome) => {
        outcome.isBest = outcome.odds === maxOdds;
      });
    });
  });

  return Object.values(marketMap);
}

/**
 * Normalize market key for consistent grouping.
 */
function normalizeMarketKey(key: string, outcomes: OddsAPIOutcome[]): string {
  if (key === "h2h") return "1x2";
  if (key === "spreads") return "handicap";
  if (key === "totals") {
    const point = outcomes[0]?.point;
    return point ? `over_under_${point}` : "over_under_2.5";
  }
  return key;
}

/**
 * Get human-readable market name.
 */
function getMarketName(key: string, outcomes: OddsAPIOutcome[]): string {
  if (key === "h2h") return "1X2";
  if (key === "spreads") return "Handicap";
  if (key === "totals") {
    const point = outcomes[0]?.point;
    return point ? `Over/Under ${point}` : "Over/Under 2.5";
  }
  return key.charAt(0).toUpperCase() + key.slice(1);
}

/**
 * Normalize outcome name for consistent display.
 */
function normalizeOutcomeName(name: string, marketKey: string): string {
  if (marketKey === "h2h") {
    // Keep team names as-is for h2h, but we need to map home/away
    return name;
  }
  if (marketKey === "totals") {
    return name.includes("Over") ? `Over ${name.split(" ")[1] || "2.5"}` : `Under ${name.split(" ")[1] || "2.5"}`;
  }
  return name;
}

/**
 * Transform API sports to internal Sport format.
 */
export function transformSport(apiSport: OddsAPISport): Sport {
  const sportIdMap: Record<string, { id: string; name: string; icon: string }> = {
    Soccer: { id: "football", name: "Football", icon: "⚽" },
    Basketball: { id: "basketball", name: "Basketball", icon: "🏀" },
    "American Football": { id: "american-football", name: "American Football", icon: "🏈" },
    "Ice Hockey": { id: "hockey", name: "Ice Hockey", icon: "🏒" },
    Baseball: { id: "baseball", name: "Baseball", icon: "⚾" },
    Tennis: { id: "tennis", name: "Tennis", icon: "🎾" },
    MMA: { id: "mma", name: "MMA", icon: "🥊" },
    Boxing: { id: "boxing", name: "Boxing", icon: "🥊" },
    Golf: { id: "golf", name: "Golf", icon: "⛳" },
    Rugby: { id: "rugby", name: "Rugby", icon: "🏉" },
    Cricket: { id: "cricket", name: "Cricket", icon: "🏏" },
  };

  const sportInfo = sportIdMap[apiSport.group] || {
    id: apiSport.group.toLowerCase().replace(/ /g, "-"),
    name: apiSport.group,
    icon: "🎯",
  };

  return {
    id: sportInfo.id,
    name: sportInfo.name,
    slug: sportInfo.id,
    icon: sportInfo.icon,
    isPopular: ["Soccer", "Basketball", "American Football", "Tennis"].includes(apiSport.group),
    leagues: [],
  };
}

/**
 * Group API sports by sport group and create leagues.
 */
export function groupSportsToLeagues(apiSports: OddsAPISport[]): {
  sports: Sport[];
  leagues: League[];
} {
  const sportMap: Record<string, Sport> = {};
  const leagues: League[] = [];

  apiSports.forEach((apiSport) => {
    const sport = transformSport(apiSport);

    if (!sportMap[sport.id]) {
      sportMap[sport.id] = sport;
    }

    // Create league from the specific sport/competition
    const league: League = {
      id: apiSport.key,
      name: apiSport.title,
      country: getCountryFromSport(apiSport),
      sportId: sport.id,
      isPopular: isPopularLeague(apiSport.key),
    };

    leagues.push(league);
    sportMap[sport.id].leagues.push(league);
  });

  return {
    sports: Object.values(sportMap),
    leagues,
  };
}

/**
 * Extract country from sport key.
 */
function getCountryFromSport(sport: OddsAPISport): string {
  const keyParts = sport.key.split("_");
  const countryMap: Record<string, string> = {
    epl: "England",
    spain: "Spain",
    germany: "Germany",
    italy: "Italy",
    france: "France",
    netherlands: "Netherlands",
    portugal: "Portugal",
    brazil: "Brazil",
    usa: "USA",
    nba: "USA",
    nfl: "USA",
    mlb: "USA",
    nhl: "USA/Canada",
    uefa: "Europe",
    atp: "Worldwide",
    wta: "Worldwide",
  };

  for (const [key, country] of Object.entries(countryMap)) {
    if (sport.key.includes(key)) return country;
  }

  return "Worldwide";
}

/**
 * Check if a league is popular.
 */
function isPopularLeague(key: string): boolean {
  const popularLeagues = [
    "soccer_epl",
    "soccer_spain_la_liga",
    "soccer_germany_bundesliga",
    "soccer_italy_serie_a",
    "soccer_uefa_champs_league",
    "basketball_nba",
    "americanfootball_nfl",
    "icehockey_nhl",
    "baseball_mlb",
  ];
  return popularLeagues.includes(key);
}

/**
 * Get all unique bookmakers from events.
 */
export function extractBookmakers(events: Event[]): Bookmaker[] {
  const bookmakerMap: Record<string, Bookmaker> = {};

  events.forEach((event) => {
    event.bookmakers.forEach((bookmaker) => {
      bookmakerMap[bookmaker.id] = bookmaker;
    });
  });

  return Object.values(bookmakerMap);
}
