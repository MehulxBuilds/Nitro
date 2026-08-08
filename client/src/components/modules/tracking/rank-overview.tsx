import { Card, CardContent } from "@/components/ui/card";
import { RankKeyword } from "@/types/rank";
import { Activity, ChartNoAxesCombined, CirclePause, Trophy } from "lucide-react";

export function RankOverview({ keywords }: { keywords: RankKeyword[] }) {
  const active = keywords.filter((item) => item.active).length;
  const ranked = keywords.filter((item) => item.currentPosition !== null);
  const topTen = ranked.filter((item) => (item.currentPosition ?? 11) <= 10).length;
  const average = ranked.length
    ? Math.round(ranked.reduce((sum, item) => sum + (item.currentPosition ?? 0), 0) / ranked.length)
    : null;

  const metrics = [
    { label: "Tracked keywords", value: keywords.length, detail: `${active} currently active`, icon: Activity },
    { label: "Top 10 positions", value: topTen, detail: `${ranked.length} ranked in Google`, icon: Trophy },
    { label: "Average position", value: average ? `#${average}` : "—", detail: "Across ranked keywords", icon: ChartNoAxesCombined },
    { label: "Paused", value: keywords.length - active, detail: "Excluded from daily checks", icon: CirclePause },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(({ label, value, detail, icon: Icon }) => (
        <Card key={label} className="border-border/70 bg-card/80 shadow-sm rounded-3xl">
          <CardContent className="flex items-start justify-between p-5">
            <div>
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
            </div>
            <div className="rounded-xl border bg-muted/50 p-2.5 text-muted-foreground">
              <Icon className="size-4" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
