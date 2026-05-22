"use client";

import type { Event } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatOdds } from "@/lib/utils";
import Link from "next/link";

interface OddsTableProps {
  event: Event;
  marketKey?: string;
  showBookmakers?: boolean;
}

export function OddsTable({
  event,
  marketKey = "1x2",
  showBookmakers = true,
}: OddsTableProps) {
  const market = event.markets.find((m) => m.key === marketKey);

  if (!market) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No odds available for this market.
      </div>
    );
  }

  // Group outcomes by name (e.g., "1", "X", "2", or team names)
  const outcomeGroups = market.outcomes.reduce(
    (acc, outcome) => {
      if (!acc[outcome.name]) {
        acc[outcome.name] = [];
      }
      acc[outcome.name].push(outcome);
      return acc;
    },
    {} as Record<string, typeof market.outcomes>
  );

  // Get unique bookmakers from the outcomes
  const bookmakerIds = [...new Set(market.outcomes.map((o) => o.bookmakerId))];
  const bookmakers = bookmakerIds
    .map((id) => event.bookmakers.find((b) => b.id === id))
    .filter((b): b is NonNullable<typeof b> => b !== null && b.isActive);

  // If no bookmakers found in event, create from outcome data
  const displayBookmakers =
    bookmakers.length > 0
      ? bookmakers
      : bookmakerIds.map((id) => ({
          id,
          name: id.charAt(0).toUpperCase() + id.slice(1).replace(/_/g, " "),
          logo: "",
          affiliateUrl: `https://${id.replace(/_/g, "")}.com`,
          isActive: true,
        }));

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-[150px] sticky left-0 bg-background z-10">
              Outcome
            </TableHead>
            <TableHead className="text-center min-w-[80px] bg-green-500/10">
              Best Odds
            </TableHead>
            {showBookmakers &&
              displayBookmakers.map((bookmaker) => (
                <TableHead
                  key={bookmaker.id}
                  className="text-center min-w-[100px]"
                >
                  <Link
                    href={bookmaker.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {bookmaker.name}
                  </Link>
                </TableHead>
              ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Object.entries(outcomeGroups).map(([outcomeName, outcomes]) => {
            // Find best odd for this outcome
            const bestOdd = Math.max(...outcomes.map((o) => o.odds));

            return (
              <TableRow key={outcomeName}>
                <TableCell className="font-medium sticky left-0 bg-background">
                  {outcomeName}
                </TableCell>
                <TableCell className="text-center bg-green-500/10">
                  <span className="font-bold text-green-600 dark:text-green-400">
                    {formatOdds(bestOdd)}
                  </span>
                </TableCell>
                {showBookmakers &&
                  displayBookmakers.map((bookmaker) => {
                    const outcome = outcomes.find(
                      (o) => o.bookmakerId === bookmaker.id
                    );
                    const isBest = outcome?.odds === bestOdd;

                    return (
                      <TableCell key={bookmaker.id} className="text-center">
                        {outcome ? (
                          <Link
                            href={bookmaker.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-block px-3 py-1 rounded transition-colors ${
                              isBest
                                ? "bg-green-500/20 text-green-600 dark:text-green-400 font-bold"
                                : "hover:bg-accent"
                            }`}
                          >
                            {formatOdds(outcome.odds)}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    );
                  })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

