import Link from "next/link";
import type { Sport } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SportCardProps {
  sport: Sport;
}

export function SportCard({ sport }: SportCardProps) {
  return (
    <Link href={`/sports/${sport.slug}`}>
      <Card className="hover:shadow-lg transition-all cursor-pointer hover:scale-105">
        <CardHeader>
          <CardTitle className="text-2xl text-center">
            <span className="text-4xl mb-2 block">{sport.icon}</span>
            {sport.name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center">
            View odds and matches
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}

