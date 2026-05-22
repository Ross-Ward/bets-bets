export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-semibold mb-4">BetMax</h3>
            <p className="text-sm text-muted-foreground">
              Compare odds from top bookmakers and find the best betting opportunities.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Sports</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="/sports/football" className="hover:text-foreground">
                  Football
                </a>
              </li>
              <li>
                <a href="/sports/basketball" className="hover:text-foreground">
                  Basketball
                </a>
              </li>
              <li>
                <a href="/sports/tennis" className="hover:text-foreground">
                  Tennis
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-foreground">
                  Betting Tips
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Odds Comparison
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Live Scores
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-foreground">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Responsible Gambling
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} BetMax. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

