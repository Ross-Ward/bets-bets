![bets](./public/banner.svg)

# BetMax - Betting Odds Comparison Platform

A modern, full-featured betting odds comparison platform built with Next.js 15+, TypeScript, and Tailwind CSS.

## Features

- 🎯 **Odds Comparison**: Compare odds from multiple bookmakers
- ⚽ **Multiple Sports**: Football, Basketball, Tennis, Hockey, Baseball
- 📊 **Live Events**: Real-time odds updates for live matches
- 🎨 **Dark/Light Mode**: Beautiful UI with theme switching
- 📱 **Responsive Design**: Mobile-friendly interface
- 🔍 **Event Search**: Find events quickly
- 📈 **Dropping Odds**: Track odds movements
- 💰 **Sure Bets**: Identify arbitrage opportunities

## Tech Stack

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Data Fetching**: React Server Components + TanStack Query
- **State Management**: React Hooks

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, or pnpm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd betmax
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Create a `.env.local` file (optional for now):
```bash
cp .env.local.example .env.local
```

4. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
betmax/
├── app/                    # Next.js App Router
│   ├── events/            # Event detail pages
│   ├── sports/            # Sport pages
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Homepage
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── event-card.tsx    # Event card component
│   ├── odds-table.tsx    # Odds comparison table
│   └── ...
├── lib/                  # Utilities and API
│   ├── api.ts           # API functions
│   ├── mock-data.ts    # Mock data generator
│   └── utils.ts        # Utility functions
├── types/               # TypeScript type definitions
└── public/             # Static assets
```

## Key Pages

- **Homepage** (`/`): Featured events, popular sports, upcoming matches
- **Sport Page** (`/sports/[sport]`): League navigation, events table, odds comparison
- **Event Page** (`/events/[eventId]`): Full odds comparison, dropping odds, sure bets

## Data Sources

The application fetches **real live odds** from **The Odds API**, which aggregates betting odds from 20+ bookmakers including:

- DraftKings, FanDuel, BetMGM, Caesars (US)
- Bet365, William Hill, Ladbrokes, Paddy Power (UK)
- Pinnacle, Unibet, Betway (International)

### Supported Sports & Leagues

- **Football/Soccer**: Premier League, La Liga, Bundesliga, Serie A, Champions League, Europa League, and more
- **Basketball**: NBA, EuroLeague, NCAAB
- **American Football**: NFL, NCAAF
- **Ice Hockey**: NHL
- **Baseball**: MLB
- **Tennis**: ATP & WTA Tours, Grand Slams
- **MMA/UFC**

## Environment Variables

Create a `.env.local` file with the following:

```bash
# REQUIRED: Get your free API key at https://the-odds-api.com/
# Free tier: 500 requests/month (sufficient for development)
ODDS_API_KEY=your_api_key_here

# OPTIONAL: App URL for internal API calls
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Getting Your API Key

1. Go to [https://the-odds-api.com/](https://the-odds-api.com/)
2. Sign up for a free account
3. Get your API key from the dashboard
4. Add it to your `.env.local` file

**Note**: Without an API key, the app will fall back to mock data for development.

## Development

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

### Building for Production

```bash
npm run build
npm start
```

## Features in Detail

### Odds Comparison
- Compare odds across multiple bookmakers
- Highlight best odds in green
- Clickable odds that link to bookmaker sites

### Market Types
- 1X2 / Moneyline
- Over/Under
- Asian Handicap (ready for extension)
- Custom markets

### Live Updates
- Live event indicators
- Real-time score updates
- Dropping odds tracking

## Future Enhancements

- [x] Real API integration (The Odds API)
- [x] Live odds from multiple bookmakers
- [x] Sure bets / arbitrage detection
- [x] Dropping odds tracking
- [ ] User accounts and favorites
- [ ] Odds alerts
- [ ] Historical odds data
- [ ] Advanced filtering
- [ ] Mobile app

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

