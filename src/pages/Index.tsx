import { useState, useMemo, useEffect } from "react";
import { Download, GraduationCap, Loader2, Sparkles } from "lucide-react";
import { CLASSIFICACOES, getDistribuicao, type Classificacao, type Periodico } from "@/data/qualis";
import { fetchAreas, fetchPeriodicosByArea } from "@/data/api";
import { AreaSelector } from "@/components/AreaSelector";
import { RankChips } from "@/components/RankChips";
import { JournalTable } from "@/components/JournalTable";
import { SearchInput } from "@/components/SearchInput";
import { DistributionChart } from "@/components/DistributionChart";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ChartSkeleton, TableSkeleton, FiltersSkeleton } from "@/components/ContentSkeleton";
import { Button } from "@/components/ui/button";
import { exportToCsv } from "@/lib/exportCsv";

const Index = () => {
  const [areas, setAreas] = useState<string[]>([]);
  const [periodicos, setPeriodicos] = useState<Periodico[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPeriodicos, setLoadingPeriodicos] = useState(false);
  const [selectedArea, setSelectedArea] = useState("");
  const [rankFilter, setRankFilter] = useState<Classificacao | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAreas()
      .then(setAreas)
      .catch((err) => console.error("Failed to load areas:", err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedArea) {
      setPeriodicos([]);
      return;
    }
    setLoadingPeriodicos(true);
    fetchPeriodicosByArea(selectedArea, rankFilter)
      .then((data) => setPeriodicos(data.periodicos))
      .catch((err) => console.error("Failed to load periodicos:", err))
      .finally(() => setLoadingPeriodicos(false));
  }, [selectedArea, rankFilter]);

  const [allPeriodicosForArea, setAllPeriodicosForArea] = useState<Periodico[]>([]);
  useEffect(() => {
    if (!selectedArea) {
      setAllPeriodicosForArea([]);
      return;
    }
    fetchPeriodicosByArea(selectedArea)
      .then((data) => setAllPeriodicosForArea(data.periodicos))
      .catch(() => {});
  }, [selectedArea]);

  const distribuicao = useMemo(() => getDistribuicao(allPeriodicosForArea), [allPeriodicosForArea]);

  const filtered = useMemo(() => {
    if (!search.trim()) return periodicos;
    const q = search.toLowerCase();
    return periodicos.filter(
      (p) =>
        p.titulo.toLowerCase().includes(q) ||
        p.issn.toLowerCase().includes(q)
    );
  }, [periodicos, search]);

  const handleExport = () => {
    const filename = `qualis_${selectedArea.toLowerCase().replace(/\s+/g, "_")}.csv`;
    exportToCsv(filtered, filename);
  };

  const handleAreaChange = (a: string) => {
    setSelectedArea(a);
    setRankFilter(null);
    setSearch("");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-muted-foreground animate-fade-in">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm font-medium">Carregando base Qualis...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b glass">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-14 flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="h-4.5 w-4.5" />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-foreground leading-tight">
                Qualis Periódicos
              </h1>
              <p className="text-[11px] text-muted-foreground leading-tight">
                Quadriênio 2021–2024
              </p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-muted-foreground bg-accent/50 rounded-full px-2.5 py-1">
              <Sparkles className="h-3 w-3 text-primary" />
              API ativa
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Controls */}
        <div className="animate-fade-in-up">
          <AreaSelector areas={areas} value={selectedArea} onChange={handleAreaChange} />
        </div>

        {!selectedArea ? (
          <div className="flex flex-col items-center justify-center py-28 text-center animate-fade-in">
            <div className="h-16 w-16 rounded-2xl bg-accent/60 flex items-center justify-center mb-5">
              <GraduationCap className="h-8 w-8 text-primary/60" />
            </div>
            <p className="text-lg font-semibold text-foreground/80">
              Selecione uma área de avaliação
            </p>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-sm">
              Escolha uma área para explorar os periódicos classificados e suas distribuições
            </p>
          </div>
        ) : (
          <div className="space-y-5" key={selectedArea}>
            {/* Rank chips + actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in-up stagger-1">
              {loadingPeriodicos ? (
                <FiltersSkeleton />
              ) : (
                <RankChips
                  distribuicao={distribuicao}
                  activeFilter={rankFilter}
                  onFilter={setRankFilter}
                />
              )}
              <div className="flex items-center gap-2">
                <SearchInput value={search} onChange={setSearch} />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExport}
                  disabled={filtered.length === 0}
                  className="shrink-0 hover-lift"
                >
                  <Download className="h-4 w-4 mr-1" />
                  CSV
                </Button>
              </div>
            </div>

            {/* Results count */}
            <p className="text-xs text-muted-foreground tabular-nums animate-fade-in stagger-2">
              {loadingPeriodicos ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Buscando periódicos...
                </span>
              ) : (
                `${filtered.length.toLocaleString("pt-BR")} periódico${filtered.length !== 1 ? "s" : ""} encontrado${filtered.length !== 1 ? "s" : ""}`
              )}
            </p>

            {/* Chart + Table — side by side on large screens */}
            <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5">
              {/* Distribution Chart */}
              <div className="animate-fade-in-up stagger-3">
                {loadingPeriodicos ? <ChartSkeleton /> : <DistributionChart distribuicao={distribuicao} />}
              </div>

              {/* Table */}
              <div className="animate-fade-in-up stagger-4">
                {loadingPeriodicos ? <TableSkeleton /> : <JournalTable data={filtered} />}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
