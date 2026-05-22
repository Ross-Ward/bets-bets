/**
 * Mock data generator for BetMax application.
 * Generates realistic betting odds and event data.
 */

import type { Bookmaker, Event, League, Market, Sport } from "@/types";

/**
 * Generate a random number between min and max (inclusive).
 */
function random(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate realistic odds (typically between 1.01 and 10.0).
 */
function generateOdds(min = 1.5, max = 5.0): number {
  return Number((Math.random() * (max - min) + min).toFixed(2));
}

/**
 * Generate a future date (hours from now).
 */
function futureDate(hours: number): string {
  const date = new Date();
  date.setHours(date.getHours() + hours);
  return date.toISOString();
}

export const mockBookmakers: Bookmaker[] = [
  {
    id: "bet365",
    name: "Bet365",
    logo: "/bookmakers/bet365.svg",
    affiliateUrl: "https://bet365.com/affiliate",
    isActive: true,
  },
  {
    id: "draftkings",
    name: "DraftKings",
    logo: "/bookmakers/draftkings.svg",
    affiliateUrl: "https://draftkings.com/affiliate",
    isActive: true,
  },
  {
    id: "pinnacle",
    name: "Pinnacle",
    logo: "/bookmakers/pinnacle.svg",
    affiliateUrl: "https://pinnacle.com/affiliate",
    isActive: true,
  },
  {
    id: "betway",
    name: "Betway",
    logo: "/bookmakers/betway.svg",
    affiliateUrl: "https://betway.com/affiliate",
    isActive: true,
  },
  {
    id: "unibet",
    name: "Unibet",
    logo: "/bookmakers/unibet.svg",
    affiliateUrl: "https://unibet.com/affiliate",
    isActive: true,
  },
  {
    id: "williamhill",
    name: "William Hill",
    logo: "/bookmakers/williamhill.svg",
    affiliateUrl: "https://williamhill.com/affiliate",
    isActive: true,
  },
];

export const mockSports: Sport[] = [
  {
    id: "football",
    name: "Football",
    slug: "football",
    icon: "⚽",
    isPopular: true,
    leagues: [],
  },
  {
    id: "basketball",
    name: "Basketball",
    slug: "basketball",
    icon: "🏀",
    isPopular: true,
    leagues: [],
  },
  {
    id: "tennis",
    name: "Tennis",
    slug: "tennis",
    icon: "🎾",
    isPopular: true,
    leagues: [],
  },
  {
    id: "hockey",
    name: "Ice Hockey",
    slug: "hockey",
    icon: "🏒",
    isPopular: false,
    leagues: [],
  },
  {
    id: "baseball",
    name: "Baseball",
    slug: "baseball",
    icon: "⚾",
    isPopular: false,
    leagues: [],
  },
];

export const mockLeagues: League[] = [
  // Football leagues
  {
    id: "premier-league",
    name: "Premier League",
    country: "England",
    sportId: "football",
    isPopular: true,
  },
  {
    id: "la-liga",
    name: "La Liga",
    country: "Spain",
    sportId: "football",
    isPopular: true,
  },
  {
    id: "bundesliga",
    name: "Bundesliga",
    country: "Germany",
    sportId: "football",
    isPopular: true,
  },
  {
    id: "serie-a",
    name: "Serie A",
    country: "Italy",
    sportId: "football",
    isPopular: true,
  },
  {
    id: "champions-league",
    name: "Champions League",
    country: "Europe",
    sportId: "football",
    isPopular: true,
  },
  // Basketball leagues
  {
    id: "nba",
    name: "NBA",
    country: "USA",
    sportId: "basketball",
    isPopular: true,
  },
  {
    id: "euroleague",
    name: "EuroLeague",
    country: "Europe",
    sportId: "basketball",
    isPopular: true,
  },
  // Tennis tournaments
  {
    id: "atp-tour",
    name: "ATP Tour",
    country: "Worldwide",
    sportId: "tennis",
    isPopular: true,
  },
  {
    id: "wta-tour",
    name: "WTA Tour",
    country: "Worldwide",
    sportId: "tennis",
    isPopular: true,
  },
  // Ice Hockey leagues
  {
    id: "nhl",
    name: "NHL",
    country: "USA/Canada",
    sportId: "hockey",
    isPopular: true,
  },
  {
    id: "khl",
    name: "KHL",
    country: "Russia/Europe",
    sportId: "hockey",
    isPopular: true,
  },
  // Baseball leagues
  {
    id: "mlb",
    name: "MLB",
    country: "USA",
    sportId: "baseball",
    isPopular: true,
  },
  {
    id: "npb",
    name: "NPB",
    country: "Japan",
    sportId: "baseball",
    isPopular: false,
  },
];

/**
 * Generate mock events for a sport.
 */
function generateEventsForSport(sportId: string, count: number): Event[] {
  const events: Event[] = [];
  const leagues = mockLeagues.filter((l) => l.sportId === sportId);

  const teamNames: Record<string, string[][]> = {
    football: [
      ["Manchester City", "Liverpool", "Arsenal", "Chelsea", "Tottenham"],
      ["Real Madrid", "Barcelona", "Atletico Madrid", "Sevilla", "Valencia"],
      ["Bayern Munich", "Borussia Dortmund", "RB Leipzig", "Bayer Leverkusen"],
    ],
    basketball: [
      ["Lakers", "Warriors", "Celtics", "Heat", "Nuggets"],
      ["Bucks", "Suns", "76ers", "Clippers", "Mavericks"],
    ],
    tennis: [
      ["Novak Djokovic", "Carlos Alcaraz", "Daniil Medvedev", "Jannik Sinner"],
      ["Iga Swiatek", "Aryna Sabalenka", "Coco Gauff", "Elena Rybakina"],
    ],
    hockey: [
      ["Toronto Maple Leafs", "Montreal Canadiens", "Boston Bruins", "New York Rangers"],
      ["Tampa Bay Lightning", "Colorado Avalanche", "Edmonton Oilers", "Vegas Golden Knights"],
    ],
    baseball: [
      ["New York Yankees", "Boston Red Sox", "Los Angeles Dodgers", "Houston Astros"],
      ["Chicago Cubs", "San Francisco Giants", "Atlanta Braves", "Toronto Blue Jays"],
    ],
  };

  const teams = teamNames[sportId] || [["Team A", "Team B"]];

  // Reason: If no leagues exist for a sport, create a fallback league
  if (leagues.length === 0) {
    return [];
  }

  for (let i = 0; i < count; i++) {
    const league = leagues[random(0, leagues.length - 1)];
    const teamGroup = teams[random(0, teams.length - 1)];
    const homeTeam = teamGroup[random(0, teamGroup.length - 1)];
    let awayTeam = teamGroup[random(0, teamGroup.length - 1)];
    while (awayTeam === homeTeam) {
      awayTeam = teamGroup[random(0, teamGroup.length - 1)];
    }

    const isLive = Math.random() < 0.15; // 15% chance of live event
    const startTime = isLive
      ? new Date(Date.now() - random(10, 90) * 60 * 1000).toISOString()
      : futureDate(random(1, 48));

    // Generate markets
    const markets: Market[] = [];

    // 1X2 / Moneyline market
    const homeOdds = generateOdds(1.5, 4.0);
    const drawOdds = generateOdds(2.5, 4.5);
    const awayOdds = generateOdds(1.5, 4.0);

    // Find best odds for each outcome
    const allHomeOdds: number[] = [];
    const allDrawOdds: number[] = [];
    const allAwayOdds: number[] = [];

    mockBookmakers.forEach(() => {
      allHomeOdds.push(generateOdds(homeOdds * 0.9, homeOdds * 1.1));
      allDrawOdds.push(generateOdds(drawOdds * 0.9, drawOdds * 1.1));
      allAwayOdds.push(generateOdds(awayOdds * 0.9, awayOdds * 1.1));
    });

    const bestHomeOdds = Math.max(...allHomeOdds);
    const bestDrawOdds = Math.max(...allDrawOdds);
    const bestAwayOdds = Math.max(...allAwayOdds);

    const market1X2: Market = {
      id: `market-1x2-${i}`,
      name: "1X2",
      key: "1x2",
      outcomes: mockBookmakers.flatMap((bookmaker, idx) => [
        {
          id: `outcome-home-${i}-${bookmaker.id}`,
          name: "1",
          odds: allHomeOdds[idx],
          bookmakerId: bookmaker.id,
          isBest: allHomeOdds[idx] === bestHomeOdds,
        },
        {
          id: `outcome-draw-${i}-${bookmaker.id}`,
          name: "X",
          odds: allDrawOdds[idx],
          bookmakerId: bookmaker.id,
          isBest: allDrawOdds[idx] === bestDrawOdds,
        },
        {
          id: `outcome-away-${i}-${bookmaker.id}`,
          name: "2",
          odds: allAwayOdds[idx],
          bookmakerId: bookmaker.id,
          isBest: allAwayOdds[idx] === bestAwayOdds,
        },
      ]),
    };

    markets.push(market1X2);

    // Over/Under market
    const overOdds = generateOdds(1.7, 2.2);
    const underOdds = generateOdds(1.7, 2.2);
    const allOverOdds: number[] = [];
    const allUnderOdds: number[] = [];

    mockBookmakers.forEach(() => {
      allOverOdds.push(generateOdds(overOdds * 0.95, overOdds * 1.05));
      allUnderOdds.push(generateOdds(underOdds * 0.95, underOdds * 1.05));
    });

    const bestOverOdds = Math.max(...allOverOdds);
    const bestUnderOdds = Math.max(...allUnderOdds);

    const marketOU: Market = {
      id: `market-ou-${i}`,
      name: "Over/Under 2.5",
      key: "over_under_2.5",
      outcomes: mockBookmakers.flatMap((bookmaker, idx) => [
        {
          id: `outcome-over-${i}-${bookmaker.id}`,
          name: "Over 2.5",
          odds: allOverOdds[idx],
          bookmakerId: bookmaker.id,
          isBest: allOverOdds[idx] === bestOverOdds,
        },
        {
          id: `outcome-under-${i}-${bookmaker.id}`,
          name: "Under 2.5",
          odds: allUnderOdds[idx],
          bookmakerId: bookmaker.id,
          isBest: allUnderOdds[idx] === bestUnderOdds,
        },
      ]),
    };

    markets.push(marketOU);

    events.push({
      id: `event-${sportId}-${i}`,
      sportId,
      leagueId: league.id,
      homeTeam,
      awayTeam,
      startTime,
      status: isLive ? "live" : "scheduled",
      markets,
      bookmakers: mockBookmakers,
      isLive,
      score: isLive
        ? {
            home: random(0, 3),
            away: random(0, 3),
          }
        : undefined,
    });
  }

  return events;
}

export const mockEvents: Event[] = [
  ...generateEventsForSport("football", 25),
  ...generateEventsForSport("basketball", 20),
  ...generateEventsForSport("tennis", 15),
  ...generateEventsForSport("hockey", 10),
  ...generateEventsForSport("baseball", 10),
];

