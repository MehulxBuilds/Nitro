import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

interface RankToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
  resultCount: number;
}

export function RankToolbar(props: RankToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-3 shadow-sm lg:flex-row lg:items-center">
      <div className="relative min-w-0 flex-1">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={props.query}
          onChange={(event) => props.onQueryChange(event.target.value)}
          placeholder="Search keywords or domains"
          className="h-10 border-0 bg-muted/60 pl-9 shadow-none focus-visible:ring-1"
        />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row h-10">
        <Select value={props.status} onValueChange={props.onStatusChange}>
          <SelectTrigger className="min-h-full w-full sm:w-36"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
          </SelectContent>
        </Select>
        <Select value={props.sort} onValueChange={props.onSortChange}>
          <SelectTrigger className="min-h-full w-full sm:w-44"><SelectValue placeholder="Sort by" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="rank_asc">Highest ranked</SelectItem>
            <SelectItem value="rank_desc">Lowest ranked</SelectItem>
            <SelectItem value="change">Biggest gain</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <span className="px-1 text-xs font-medium text-muted-foreground">{props.resultCount} results</span>
    </div>
  );
}
