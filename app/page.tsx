import {
  fetchFeaturedEvents,
  fetchSports,
  fetchUpcomingEvents,
  fetchLiveEvents,
} from "@/lib/api";
import { SportCard } from "@/components/sport-card";
import { EventCard } from "@/components/event-card";
import Link from "next/link";

export const revalidate = 60; // Revalidate every 60 seconds for fresh data

export default async function HomePage() {
  const [sports, featuredEvents, upcomingEvents, liveEvents] = await Promise.all([
    fetchSports(),
    fetchFeaturedEvents(6),
    fetchUpcomingEvents(12),
    fetchLiveEvents(),
  ]);

  const popularSports = sports.filter((s) => s.isPopular);

  return (
    <div className="container py-8 space-y-12">
      {/* Hero Section */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Compare Odds from Top Bookmakers
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Find the best betting odds for football, basketball, tennis, and
            more. Get the highest value on every bet.
          </p>
        </div>

        {/* Live Events - Prominent Section */}
        {liveEvents.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                Live Now
              </h2>
              <span className="text-sm text-muted-foreground">
                {liveEvents.length} live events
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {liveEvents.slice(0, 6).map((event) => (
                <EventCard key={event.id} event={event} showLeague />
              ))}
            </div>
          </div>
        )}

        {/* Featured Events */}
        {featuredEvents.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Featured Events</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredEvents.map((event) => (
                <EventCard key={event.id} event={event} showLeague />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Popular Sports */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Popular Sports</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {popularSports.map((sport) => (
            <SportCard key={sport.id} sport={sport} />
          ))}
        </div>
      </section>

      {/* Upcoming Matches */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Upcoming Matches</h2>
          <Link
            href="/sports/football"
            className="text-sm text-primary hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {upcomingEvents.map((event) => (
            <EventCard key={event.id} event={event} showLeague />
          ))}
        </div>
      </section>

      {/* Data Source Notice */}
      <section className="text-center py-4 text-sm text-muted-foreground">
        <p>
          Odds data provided by multiple bookmakers. Odds are subject to change.
          Please check bookmaker sites for the most current odds.
        </p>
      </section>
    </div>
  );
}

