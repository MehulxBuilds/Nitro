"use client";

import { AddKeywordDialog } from "@/components/modules/tracking/add-keyword-dialog";
import { RankKeywordCard } from "@/components/modules/tracking/rank-keyword-card";
import { RankOverview } from "@/components/modules/tracking/rank-overview";
import { RankToolbar } from "@/components/modules/tracking/rank-toolbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAddKeyword, useDeleteKeyword, useRankList, useRefreshRank, useToggleRank } from "@/hooks/use-rank";
import { RankKeyword } from "@/types/rank";
import { Plus, Radar, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";

export default function RankingPage() {
  const [sortBy, setSortBy] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);
  const [newKeyword, setNewKeyword] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [addError, setAddError] = useState("");

  const { data: ranks, isPending } = useRankList();
  const addKeyword = useAddKeyword();
  const toggleRank = useToggleRank();
  const deleteRank = useDeleteKeyword();
  const refreshRank = useRefreshRank();
  const keywords = useMemo(() => (ranks?.keywords ?? []) as RankKeyword[], [ranks?.keywords]);

  const processedData = useMemo(() => keywords
    .filter((rank) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = !query || rank.keyword.toLowerCase().includes(query) || rank.domain.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || (statusFilter === "active" ? rank.active : !rank.active);
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === "rank_asc") return (a.currentPosition ?? 999) - (b.currentPosition ?? 999);
      if (sortBy === "rank_desc") return (b.currentPosition ?? 0) - (a.currentPosition ?? 0);
      if (sortBy === "change") return (b.positionChange ?? 0) - (a.positionChange ?? 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }), [keywords, searchQuery, sortBy, statusFilter]);

  async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAddError("");
    try {
      await addKeyword.mutateAsync({ keyword: newKeyword.trim(), url: newUrl.trim() });
      setNewKeyword("");
      setNewUrl("");
      setShowAddModal(false);
    } catch (error) {
      setAddError(error instanceof Error ? error.message : "Failed to add keyword");
    }
  }

  async function handleRefresh(id: string) {
    setRefreshing(id);
    try { await refreshRank.mutateAsync({ id }); }
    finally { setRefreshing(null); }
  }

  async function handleToggle(id: string) {
    setToggling(id);
    try { await toggleRank.mutateAsync({ id }); }
    finally { setToggling(null); }
  }

  async function handleDelete(id: string) {
    setDeleting(id);
    try { await deleteRank.mutateAsync({ id }); }
    finally { setDeleting(null); }
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-6 px-2 pb-10 sm:px-4 lg:px-6">
      <section className="relative overflow-hidden rounded-3xl border bg-card px-6 py-7 shadow-sm sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-primary/5 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"><Radar className="size-4" /> Search visibility</div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Rank intelligence, without the noise.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">Monitor keyword movement, spot wins, and keep your daily Google visibility in one focused workspace.</p>
          </div>
          <Button size="lg" onClick={() => setShowAddModal(true)} className="h-11 rounded-xl px-5 shadow-sm"><Plus /> Track keyword</Button>
        </div>
      </section>

      {isPending ? <DashboardSkeleton /> : <>
        <RankOverview keywords={keywords} />
        <RankToolbar query={searchQuery} onQueryChange={setSearchQuery} status={statusFilter} onStatusChange={setStatusFilter} sort={sortBy} onSortChange={setSortBy} resultCount={processedData.length} />

        {processedData.length ? (
          <section className="space-y-3" aria-label="Tracked keywords">
            {processedData.map((keyword) => <RankKeywordCard
              key={keyword.id}
              keyword={keyword}
              refreshing={refreshing === keyword.id}
              deleting={deleting === keyword.id}
              toggling={toggling === keyword.id}
              onRefresh={() => handleRefresh(keyword.id)}
              onToggle={() => handleToggle(keyword.id)}
              onDelete={() => handleDelete(keyword.id)}
            />)}
          </section>
        ) : (
          <Card className="border-dashed"><CardContent className="flex flex-col items-center px-6 py-16 text-center">
            <div className="mb-4 rounded-2xl border bg-muted/40 p-4"><Sparkles className="size-6 text-muted-foreground" /></div>
            <h2 className="text-lg font-semibold">{keywords.length ? "No matching keywords" : "Your search workspace is ready"}</h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">{keywords.length ? "Try another search or clear the current status filter." : "Track your first keyword to start building daily search visibility history."}</p>
            {!keywords.length && <Button className="mt-6" onClick={() => setShowAddModal(true)}><Plus /> Track your first keyword</Button>}
          </CardContent></Card>
        )}
      </>}

      <AddKeywordDialog
        open={showAddModal}
        onOpenChange={(open) => { setShowAddModal(open); if (!open) setAddError(""); }}
        keyword={newKeyword}
        onKeywordChange={setNewKeyword}
        url={newUrl}
        onUrlChange={setNewUrl}
        error={addError}
        loading={addKeyword.isPending}
        onSubmit={handleAdd}
      />
    </main>
  );
}

function DashboardSkeleton() {
  return <div className="space-y-5">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-xl" />)}</div>
    <Skeleton className="h-16 rounded-2xl" />
    <Skeleton className="h-32 rounded-xl" />
    <Skeleton className="h-32 rounded-xl" />
  </div>;
}
