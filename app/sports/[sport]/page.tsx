import { notFound } from "next/navigation";
import {
  fetchSportBySlug,
  fetchLeaguesBySport,
  fetchEventsBySport,
} from "@/lib/api";
import { EventCard } from "@/components/event-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatTime, formatOdds } from "@/lib/utils";
import Link from "next/link";
import type { Metadata } from "next";
import type { Market } from "@/types";

export const revalidate = 60; // Revalidate every 60 seconds

interface SportPageProps {
  params: Promise<{ sport: string }>;
  searchParams: Promise<{ league?: string }>;
}

export async function generateMetadata({
  params,
}: SportPageProps): Promise<Metadata> {
  const { sport } = await params;
  const sportData = await fetchSportBySlug(sport);

  if (!sportData) {
    return {
      title: "Sport Not Found",
    };
  }

  return {
    title: `${sportData.name} Odds - BetMax`,
    description: `Compare ${sportData.name.toLowerCase()} odds from top bookmakers.`,
  };
}

/**
 * Get best odds for a specific outcome in a market.
 * Handles both team names and generic outcome names (1, X, 2).
 */
function getBestOdd(
  market: Market | undefined,
  outcomeName: string,
  homeTeam?: string,
  awayTeam?: string
): number | null {
  if (!market) return null;

  // Find outcomes matching the name or team
  const outcomes = market.outcomes.filter((o) => {
    const name = o.name.toLowerCase();
    const target = outcomeName.toLowerCase();

    // Direct match
    if (name === target) return true;

    // Match team names for h2h
    if (outcomeName === "1" && homeTeam && name === homeTeam.toLowerCase()) return true;
    if (outcomeName === "2" && awayTeam && name === awayTeam.toLowerCase()) return true;
    if (outcomeName === "X" && (name === "draw" || name === "x")) return true;

    // Match Over/Under
    if (target.includes("over") && name.includes("over")) return true;
    if (target.includes("under") && name.includes("under")) return true;

    return false;
  });

  if (outcomes.length === 0) return null;
  return Math.max(...outcomes.map((o) => o.odds));
}

export default async function SportPage({ params, searchParams }: SportPageProps) {
  const { sport: sportSlug } = await params;
  const { league: selectedLeague } = await searchParams;

  const [sport, leagues, events] = await Promise.all([
    fetchSportBySlug(sportSlug),
    fetchLeaguesBySport(sportSlug),
    fetchEventsBySport(sportSlug, selectedLeague),
  ]);

  if (!sport) {
    notFound();
  }

  const popularLeagues = leagues.filter((l) => l.isPopular);
  const otherLeagues = leagues.filter((l) => !l.isPopular);

  // Separate live and upcoming events
  const liveEvents = events.filter((e) => e.isLive);
  const upcomingEvents = events.filter((e) => !e.isLive);

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          <span className="text-4xl mr-2">{sport.icon}</span>
          {sport.name} Odds
        </h1>
        <p className="text-muted-foreground">
          Compare odds from top bookmakers for {sport.name.toLowerCase()} matches.
          {events.length > 0 && (
            <span className="ml-2 text-sm">
              ({events.length} events available)
            </span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Leagues */}
        <aside className="lg:col-span-1">
          <div className="sticky top-20 space-y-4">
            <h2 className="text-lg font-semibold">Leagues</h2>
            <div className="space-y-1 max-h-[70vh] overflow-y-auto">
              <Link
                href={`/sports/${sportSlug}`}
                className={`block p-2 rounded-md hover:bg-accent text-sm transition-colors ${
                  !selectedLeague ? "bg-accent font-medium" : ""
                }`}
              >
                All Leagues
              </Link>

              {popularLeagues.length > 0 && (
                <>
                  <div className="text-xs text-muted-foreground uppercase tracking-wide pt-2 pb-1">
                    Popular
                  </div>
                  {popularLeagues.map((league) => (
                    <Link
                      key={league.id}
                      href={`/sports/${sportSlug}?league=${league.id}`}
                      className={`block p-2 rounded-md hover:bg-accent text-sm transition-colors ${
                        selectedLeague === league.id ? "bg-accent font-medium" : ""
                      }`}
                    >
                      {league.name}
                      <span className="text-xs text-muted-foreground ml-1">
                        ({league.country})
                      </span>
                    </Link>
                  ))}
                </>
              )}

              {otherLeagues.length > 0 && (
                <>
                  <div className="text-xs text-muted-foreground uppercase tracking-wide pt-2 pb-1">
                    Other Leagues
                  </div>
                  {otherLeagues.map((league) => (
                    <Link
                      key={league.id}
                      href={`/sports/${sportSlug}?league=${league.id}`}
                      className={`block p-2 rounded-md hover:bg-accent text-sm transition-colors ${
                        selectedLeague === league.id ? "bg-accent font-medium" : ""
                      }`}
                    >
                      {league.name}
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-8">
          {/* Live Events Section */}
          {liveEvents.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                Live Now ({liveEvents.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {liveEvents.map((event) => (
                  <EventCard key={event.id} event={event} showLeague />
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Events Table */}
          {upcomingEvents.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold">
                Upcoming Matches ({upcomingEvents.length})
              </h2>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[200px]">Match</TableHead>
                      <TableHead className="min-w-[100px]">Time</TableHead>
                      <TableHead className="text-center min-w-[60px]">1</TableHead>
                      <TableHead className="text-center min-w-[60px]">X</TableHead>
                      <TableHead className="text-center min-w-[60px]">2</TableHead>
                      <TableHead className="text-center min-w-[80px]">Over</TableHead>
                      <TableHead className="text-center min-w-[80px]">Under</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {upcomingEvents.slice(0, 30).map((event) => {
                      const market1X2 = event.markets.find(
                        (m) => m.key === "1x2" || m.key === "h2h"
                      );
                      const marketOU = event.markets.find((m) =>
                        m.key.includes("over_under") || m.key.includes("totals")
                      );

                      const homeOdds = getBestOdd(market1X2, "1", event.homeTeam, event.awayTeam);
                      const drawOdds = getBestOdd(market1X2, "X", event.homeTeam, event.awayTeam);
                      const awayOdds = getBestOdd(market1X2, "2", event.homeTeam, event.awayTeam);
                      const overOdds = getBestOdd(marketOU, "over");
                      const underOdds = getBestOdd(marketOU, "under");

                      return (
                        <TableRow
                          key={event.id}
                          className="cursor-pointer hover:bg-muted/50"
                        >
                          <TableCell>
                            <Link
                              href={`/events/${event.id}`}
                              className="font-medium hover:underline block"
                            >
                              {event.homeTeam} vs {event.awayTeam}
                            </Link>
                            <span className="text-xs text-muted-foreground">
                              {event.leagueId.replace(/-/g, " ").replace(/_/g, " ")}
                            </span>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatTime(event.startTime)}
                          </TableCell>
                          <TableCell className="text-center">
                            <span className={`font-semibold ${homeOdds ? "text-green-600 dark:text-green-400" : ""}`}>
                              {homeOdds ? formatOdds(homeOdds) : "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-semibold">
                              {drawOdds ? formatOdds(drawOdds) : "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className={`font-semibold ${awayOdds ? "text-green-600 dark:text-green-400" : ""}`}>
                              {awayOdds ? formatOdds(awayOdds) : "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-semibold text-blue-600 dark:text-blue-400">
                              {overOdds ? formatOdds(overOdds) : "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-semibold text-blue-600 dark:text-blue-400">
                              {underOdds ? formatOdds(underOdds) : "-"}
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Empty State */}
          {events.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                No events available for this sport/league at the moment.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Check back later or select a different league.
              </p>
            </div>
          )}

          {/* Card View */}
          {upcomingEvents.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold">All Events</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcomingEvents.map((event) => (
                  <EventCard key={event.id} event={event} showLeague />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

