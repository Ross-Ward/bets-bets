import { notFound } from "next/navigation";
import {
  fetchEventById,
  fetchDroppingOdds,
  fetchSureBets,
} from "@/lib/api";
import { OddsTable } from "@/components/odds-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatTime, formatDate } from "@/lib/utils";
import type { Metadata } from "next";
import Link from "next/link";

export const revalidate = 30; // Revalidate every 30 seconds for fresh odds

interface EventPageProps {
  params: Promise<{ eventId: string }>;
}

export async function generateMetadata({
  params,
}: EventPageProps): Promise<Metadata> {
  const { eventId } = await params;
  const event = await fetchEventById(eventId);

  if (!event) {
    return {
      title: "Event Not Found",
    };
  }

  return {
    title: `${event.homeTeam} vs ${event.awayTeam} - BetMax`,
    description: `Compare odds for ${event.homeTeam} vs ${event.awayTeam} from top bookmakers.`,
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { eventId } = await params;
  const [event, droppingOdds, sureBets] = await Promise.all([
    fetchEventById(eventId),
    fetchDroppingOdds(eventId),
    fetchSureBets(10),
  ]);

  if (!event) {
    notFound();
  }

  // Filter sure bets for this event
  const eventSureBets = sureBets.filter((sb) => sb.eventId === eventId);

  return (
    <div className="container py-8">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        {" / "}
        <Link href={`/sports/${event.sportId}`} className="hover:underline">
          {event.sportId.charAt(0).toUpperCase() + event.sportId.slice(1)}
        </Link>
        {" / "}
        <span className="text-foreground">
          {event.homeTeam} vs {event.awayTeam}
        </span>
      </div>

      {/* Event Header */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-sm text-muted-foreground mb-1 uppercase tracking-wide">
              {event.leagueId.replace(/-/g, " ").replace(/_/g, " ")}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              {event.homeTeam} vs {event.awayTeam}
            </h1>
            <div className="flex items-center gap-4 text-muted-foreground">
              <span>{formatDate(event.startTime)}</span>
              <span>{formatTime(event.startTime)}</span>
              {event.isLive && event.score && (
                <span className="font-bold text-2xl text-foreground">
                  {event.score.home} - {event.score.away}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {event.isLive && (
              <Badge variant="destructive" className="animate-pulse text-lg px-4 py-2">
                LIVE
              </Badge>
            )}
            {event.status === "scheduled" && (
              <Badge variant="outline" className="text-lg px-4 py-2">
                Scheduled
              </Badge>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="bg-muted px-3 py-1 rounded-md">
            <span className="text-muted-foreground">Bookmakers: </span>
            <span className="font-semibold">{event.bookmakers.length}</span>
          </div>
          <div className="bg-muted px-3 py-1 rounded-md">
            <span className="text-muted-foreground">Markets: </span>
            <span className="font-semibold">{event.markets.length}</span>
          </div>
          {eventSureBets.length > 0 && (
            <div className="bg-green-500/10 text-green-600 dark:text-green-400 px-3 py-1 rounded-md">
              <span>Arbitrage Available!</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Odds Comparison */}
        <div className="lg:col-span-2 space-y-6">
          {/* Odds Comparison */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Odds Comparison</span>
                <span className="text-sm font-normal text-muted-foreground">
                  Best odds highlighted in green
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {event.markets.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No odds available for this event yet.
                </p>
              ) : (
                event.markets.map((market) => (
                  <div key={market.id} className="mb-8 last:mb-0">
                    <h3 className="text-lg font-semibold mb-4 pb-2 border-b">
                      {market.name}
                    </h3>
                    <OddsTable event={event} marketKey={market.key} />
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Dropping Odds */}
          {droppingOdds.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-yellow-500">↓</span>
                  Dropping Odds
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {droppingOdds.map((dropping, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-md bg-yellow-500/10 border border-yellow-500/20"
                    >
                      <div>
                        <div className="font-medium">
                          {dropping.outcomeName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {dropping.bookmakerId} • {dropping.marketKey}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm">
                          <span className="text-muted-foreground line-through mr-2">
                            {dropping.previousOdds}
                          </span>
                          <span className="font-bold">{dropping.currentOdds}</span>
                        </div>
                        <Badge variant="outline" className="text-yellow-600">
                          -{Math.abs(dropping.changePercent).toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Sure Bets for this event */}
          {eventSureBets.length > 0 && (
            <Card className="border-green-500/50">
              <CardHeader>
                <CardTitle className="text-green-600 dark:text-green-400">
                  Sure Bets (Arbitrage)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {eventSureBets.map((sureBet) => (
                    <div
                      key={sureBet.id}
                      className="p-3 rounded-md bg-green-500/10 border border-green-500/20"
                    >
                      <div className="font-bold text-green-600 dark:text-green-400 text-lg mb-2">
                        +{sureBet.profitPercent}% Profit
                      </div>
                      <div className="text-sm space-y-1">
                        {sureBet.outcomes.map((outcome, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>{outcome.name}</span>
                            <span className="font-medium">
                              {outcome.odds.toFixed(2)} @ {outcome.bookmakerId}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Bookmakers */}
          <Card>
            <CardHeader>
              <CardTitle>
                Bookmakers ({event.bookmakers.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {event.bookmakers.map((bookmaker) => (
                  <Link
                    key={bookmaker.id}
                    href={bookmaker.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2 rounded-md hover:bg-accent transition-colors text-sm"
                  >
                    <span className="font-medium">{bookmaker.name}</span>
                    <span className="text-primary">Visit →</span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Market Types */}
          <Card>
            <CardHeader>
              <CardTitle>Available Markets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {event.markets.map((market) => (
                  <Badge key={market.id} variant="secondary">
                    {market.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

