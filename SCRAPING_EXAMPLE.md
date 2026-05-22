# Scraping Scripts Example

This document provides examples of how you could implement scraping scripts for odds data. Currently, the application uses mock data, but these examples show how to integrate real scraping.

## Example: Basic Scraper Structure

```typescript
// lib/scrapers/base-scraper.ts
export abstract class BaseScraper {
  abstract fetchOdds(sport: string, league?: string): Promise<Event[]>;
  
  protected async fetchPage(url: string): Promise<string> {
    // Use libraries like puppeteer, cheerio, or playwright
    // For example with axios + cheerio:
    const response = await axios.get(url);
    return response.data;
  }
  
  protected parseOdds(html: string): Event[] {
    // Parse HTML and extract odds data
    // Return structured Event objects
    return [];
  }
}
```

## Example: Puppeteer Scraper

```typescript
// lib/scrapers/puppeteer-scraper.ts
import puppeteer from 'puppeteer';
import type { Event } from '@/types';

export class PuppeteerScraper {
  async scrapeOdds(sport: string): Promise<Event[]> {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    try {
      await page.goto(`https://example-odds-site.com/${sport}`);
      
      // Wait for odds to load
      await page.waitForSelector('.odds-table');
      
      // Extract data
      const events = await page.evaluate(() => {
        // Scraping logic here
        return [];
      });
      
      return events;
    } finally {
      await browser.close();
    }
  }
}
```

## Example: API Integration

```typescript
// lib/scrapers/api-scraper.ts
import axios from 'axios';
import type { Event } from '@/types';

export class APIScraper {
  private apiKey: string;
  private baseUrl = 'https://api.the-odds-api.com/v4';
  
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }
  
  async fetchOdds(sport: string, regions = 'us'): Promise<Event[]> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/sports/${sport}/odds`,
        {
          params: {
            apiKey: this.apiKey,
            regions,
            markets: 'h2h,spreads,totals',
          },
        }
      );
      
      // Transform API response to Event format
      return this.transformResponse(response.data);
    } catch (error) {
      console.error('Error fetching odds:', error);
      throw error;
    }
  }
  
  private transformResponse(data: unknown[]): Event[] {
    // Transform API response to match Event interface
    return [];
  }
}
```

## Integration with Existing API

To integrate scraping into the existing app:

1. Update `lib/api.ts` to use scrapers instead of mock data:

```typescript
import { APIScraper } from './scrapers/api-scraper';

const scraper = new APIScraper(process.env.ODDS_API_KEY!);

export async function fetchEventsBySport(
  sportId: string,
  leagueId?: string
): Promise<Event[]> {
  // Use scraper instead of mock data
  return scraper.fetchOdds(sportId);
}
```

2. Add scraping scripts to `package.json`:

```json
{
  "scripts": {
    "scrape": "tsx scripts/scrape-odds.ts",
    "scrape:all": "tsx scripts/scrape-all-sports.ts"
  }
}
```

## Notes

- Always respect robots.txt and rate limits
- Use proper error handling and retries
- Cache results to avoid excessive requests
- Consider using a headless browser for JavaScript-heavy sites
- For production, use a queue system (Bull, BullMQ) for scheduled scraping

