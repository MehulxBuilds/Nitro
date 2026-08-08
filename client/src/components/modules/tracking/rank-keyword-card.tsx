import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RankKeyword } from "@/types/rank";
import { ArrowDownRight, ArrowUpRight, Clock3, ExternalLink, Eye, EyeOff, Globe2, Loader2, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";

interface RankKeywordCardProps {
  keyword: RankKeyword;
  refreshing: boolean;
  deleting: boolean;
  toggling: boolean;
  onRefresh: () => void;
  onToggle: () => void;
  onDelete: () => void;
}

export function RankKeywordCard({ keyword, refreshing, deleting, toggling, onRefresh, onToggle, onDelete }: RankKeywordCardProps) {
  const checking = keyword.status === "CHECKING";
  const failed = keyword.status === "FAILED";
  const change = keyword.positionChange ?? 0;

  return (
    <Card className={`group overflow-hidden border-border/70 shadow-sm transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-md rounded-3xl ${!keyword.active ? "bg-muted/30" : "bg-card"}`}>
      <CardContent className="p-0">
        <div className="grid gap-5 p-5 lg:grid-cols-[84px_minmax(0,1fr)_auto] lg:items-center">
          <div className={`flex size-20 flex-col items-center justify-center rounded-2xl border ${failed ? "border-destructive/20 bg-destructive/5 text-destructive" : "bg-muted/50"}`}>
            {checking ? <Loader2 className="size-6 animate-spin" /> : <>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Position</span>
              <span className="mt-1 text-2xl font-semibold tracking-tight">{keyword.currentPosition ? `#${keyword.currentPosition}` : "—"}</span>
            </>}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/dashboard/ranking/${keyword.id}`} className="truncate text-base font-semibold tracking-tight hover:underline">
                {keyword.keyword}
              </Link>
              <Badge variant={keyword.active ? "secondary" : "outline"}>{keyword.active ? "Active" : "Paused"}</Badge>
              {failed && <Badge variant="destructive">Check failed</Badge>}
              {checking && <Badge variant="outline">Checking</Badge>}
            </div>
            <div className="mt-2 flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
              <Globe2 className="size-3.5 shrink-0" />
              <span className="truncate">{keyword.domain}</span>
              {keyword.currentPage && <span className="shrink-0">· Page {keyword.currentPage}</span>}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span>Best <strong className="ml-1 font-semibold text-foreground">{keyword.bestPosition ? `#${keyword.bestPosition}` : "—"}</strong></span>
              <span>Competitors <strong className="ml-1 font-semibold text-foreground">{keyword.competitors.length}</strong></span>
              <span className={`flex items-center gap-1 font-semibold ${change > 0 ? "text-emerald-600" : change < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                {change > 0 ? <ArrowUpRight className="size-3.5" /> : change < 0 ? <ArrowDownRight className="size-3.5" /> : null}
                {change > 0 ? `+${change}` : change} change
              </span>
              {keyword.lastChecked && <span className="flex items-center gap-1"><Clock3 className="size-3.5" /> Updated {new Date(keyword.lastChecked).toLocaleString()}</span>}
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl border bg-background/80 p-1">
            <Button asChild size="icon" variant="ghost" title="View details"><Link href={`/dashboard/ranking/${keyword.id}`}><ExternalLink /></Link></Button>
            <Button size="icon" variant="ghost" title={checking ? "Retry rank check" : "Refresh ranking"} disabled={refreshing} onClick={onRefresh}>
              <RefreshCw className={refreshing || checking ? "animate-spin" : ""} />
            </Button>
            <Button size="icon" variant="ghost" title={keyword.active ? "Pause tracking" : "Resume tracking"} disabled={toggling} onClick={onToggle}>
              {toggling ? <Loader2 className="animate-spin" /> : keyword.active ? <Eye /> : <EyeOff />}
            </Button>
            <Button size="icon" variant="ghost" title="Delete keyword" disabled={deleting} onClick={onDelete} className="hover:bg-destructive/10 hover:text-destructive">
              {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
