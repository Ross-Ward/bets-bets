import Link from "next/link";
import type { Event, Market } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatTime, isStartingSoon } from "@/lib/utils";

interface EventCardProps {
  event: Event;
  showLeague?: boolean;
}

/**
 * Get the best odds for each outcome in a market.
 */
function getBestOddsForMarket(market: Market): { name: string; odds: number; isBest: boolean }[] {
  const outcomeGroups: Record<string, number[]> = {};

  // Group odds by outcome name
  market.outcomes.forEach((outcome) => {
    if (!outcomeGroups[outcome.name]) {
      outcomeGroups[outcome.name] = [];
    }
    outcomeGroups[outcome.name].push(outcome.odds);
  });

  // Get best (highest) odds for each outcome
  return Object.entries(outcomeGroups).map(([name, odds]) => ({
    name,
    odds: Math.max(...odds),
    isBest: true,
  }));
}

/**
 * Map outcome names for display.
 */
function getDisplayName(name: string, homeTeam: string, awayTeam: string): string {
  // For h2h markets, the outcome name is the team name
  if (name === homeTeam) return "1";
  if (name === awayTeam) return "2";
  if (name.toLowerCase() === "draw") return "X";
  // For totals
  if (name.toLowerCase().includes("over")) return "Over";
  if (name.toLowerCase().includes("under")) return "Under";
  return name;
}

export function EventCard({ event, showLeague = false }: EventCardProps) {
  const startingSoon = isStartingSoon(event.startTime);

  // Get the 1X2 / h2h market
  const h2hMarket = event.markets.find(
    (m) => m.key === "1x2" || m.key === "h2h"
  );

  // Get best odds for display
  const displayOdds = h2hMarket ? getBestOddsForMarket(h2hMarket) : [];

  // For h2h, we might have 2 outcomes (no draw) or 3 (with draw)
  const hasThreeOutcomes = displayOdds.length >= 3;

  return (
    <Link href={`/events/${event.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
        <CardHeader className="pb-3">
          {showLeague && (
            <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">
              {event.leagueId.replace(/-/g, " ").replace(/_/g, " ")}
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base leading-tight">
              {event.homeTeam} vs {event.awayTeam}
            </CardTitle>
            <div className="flex gap-1 shrink-0">
              {event.isLive && (
                <Badge variant="destructive" className="animate-pulse text-xs">
                  LIVE
                </Badge>
              )}
              {startingSoon && !event.isLive && (
                <Badge variant="outline" className="text-xs">
                  Soon
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
            <span>{formatTime(event.startTime)}</span>
            {event.isLive && event.score && (
              <span className="font-semibold text-foreground text-lg">
                {event.score.home} - {event.score.away}
              </span>
            )}
          </div>

          {displayOdds.length > 0 && (
            <div className="flex gap-2 text-sm">
              {/* Home win */}
              {displayOdds[0] && (
                <div className="flex-1 text-center p-2 rounded bg-green-500/10 hover:bg-green-500/20 transition-colors">
                  <div className="text-xs text-muted-foreground mb-1">
                    {getDisplayName(displayOdds[0].name, event.homeTeam, event.awayTeam)}
                  </div>
                  <div className="font-bold text-green-600 dark:text-green-400">
                    {displayOdds[0].odds.toFixed(2)}
                  </div>
                </div>
              )}

              {/* Draw (if 3-way market) */}
              {hasThreeOutcomes && displayOdds[1] && (
                <div className="flex-1 text-center p-2 rounded bg-muted hover:bg-accent transition-colors">
                  <div className="text-xs text-muted-foreground mb-1">
                    {getDisplayName(displayOdds[1].name, event.homeTeam, event.awayTeam)}
                  </div>
                  <div className="font-bold">
                    {displayOdds[1].odds.toFixed(2)}
                  </div>
                </div>
              )}

              {/* Away win */}
              {displayOdds[hasThreeOutcomes ? 2 : 1] && (
                <div className="flex-1 text-center p-2 rounded bg-green-500/10 hover:bg-green-500/20 transition-colors">
                  <div className="text-xs text-muted-foreground mb-1">
                    {getDisplayName(
                      displayOdds[hasThreeOutcomes ? 2 : 1].name,
                      event.homeTeam,
                      event.awayTeam
                    )}
                  </div>
                  <div className="font-bold text-green-600 dark:text-green-400">
                    {displayOdds[hasThreeOutcomes ? 2 : 1].odds.toFixed(2)}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bookmaker count indicator */}
          {event.bookmakers.length > 0 && (
            <div className="mt-2 text-xs text-muted-foreground text-center">
              {event.bookmakers.length} bookmaker{event.bookmakers.length !== 1 ? "s" : ""}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

