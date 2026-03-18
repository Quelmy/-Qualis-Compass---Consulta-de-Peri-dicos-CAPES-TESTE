import { cn } from "@/lib/utils";
import { CLASSIFICACOES, type Classificacao } from "@/data/qualis";

const rankStyles: Record<string, string> = {
  A1: "bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200",
  A2: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
  A3: "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100",
  A4: "bg-teal-50/70 text-teal-600 border-teal-200 hover:bg-teal-100",
  B1: "bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200",
  B2: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100",
  B3: "bg-amber-50/70 text-amber-600 border-amber-200 hover:bg-amber-100",
  B4: "bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100",
  B5: "bg-orange-50/70 text-orange-500 border-orange-200 hover:bg-orange-100",
  C: "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100",
};

const rankStylesActive: Record<string, string> = {
  A1: "bg-emerald-600 text-white border-emerald-700",
  A2: "bg-emerald-500 text-white border-emerald-600",
  A3: "bg-teal-500 text-white border-teal-600",
  A4: "bg-teal-400 text-white border-teal-500",
  B1: "bg-amber-500 text-white border-amber-600",
  B2: "bg-amber-400 text-white border-amber-500",
  B3: "bg-amber-400/90 text-white border-amber-500",
  B4: "bg-orange-400 text-white border-orange-500",
  B5: "bg-orange-400/90 text-white border-orange-500",
  C: "bg-rose-500 text-white border-rose-600",
};

interface RankChipsProps {
  distribuicao: Record<Classificacao, number>;
  activeFilter: Classificacao | null;
  onFilter: (rank: Classificacao | null) => void;
}

export function RankChips({ distribuicao, activeFilter, onFilter }: RankChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {CLASSIFICACOES.map((rank) => {
        const count = distribuicao[rank];
        const isActive = activeFilter === rank;
        return (
          <button
            key={rank}
            onClick={() => onFilter(isActive ? null : rank)}
            disabled={count === 0}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
              isActive ? (rankStylesActive[rank] || "") : (rankStyles[rank] || "")
            )}
          >
            {rank}
            <span className={cn(
              "tabular-nums rounded-full px-1.5 py-0.5 text-[10px] font-bold min-w-[20px] text-center",
              isActive ? "bg-white/25" : "bg-black/5"
            )}>
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function RankBadge({ rank }: { rank: Classificacao }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold",
      rankStyles[rank] || "bg-muted text-muted-foreground border-border"
    )}>
      {rank}
    </span>
  );
}
