import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { CLASSIFICACOES, type Classificacao } from "@/data/qualis";

const RANK_COLORS: Record<string, string> = {
  A1: "#059669",
  A2: "#10b981",
  A3: "#14b8a6",
  A4: "#2dd4bf",
  B1: "#f59e0b",
  B2: "#fbbf24",
  B3: "#fcd34d",
  B4: "#fb923c",
  B5: "#fdba74",
  C: "#f43f5e",
};

interface DistributionChartProps {
  distribuicao: Record<Classificacao, number>;
}

export function DistributionChart({ distribuicao }: DistributionChartProps) {
  const chartData = useMemo(
    () =>
      CLASSIFICACOES.map((rank) => ({
        rank,
        count: distribuicao[rank],
      })),
    [distribuicao]
  );

  const total = useMemo(() => Object.values(distribuicao).reduce((a, b) => a + b, 0), [distribuicao]);

  if (total === 0) return null;

  return (
    <div className="rounded-lg border bg-card shadow-sm p-4 hover-lift transition-shadow duration-300 lg:sticky lg:top-20">
      <h3 className="text-sm font-semibold text-foreground mb-3">
        Distribuição por Classificação
      </h3>
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="rank"
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                fontSize: "12px",
                color: "hsl(var(--foreground))",
                boxShadow: "0 4px 12px -2px hsl(var(--foreground) / 0.08)",
              }}
              formatter={(value: number) => [value.toLocaleString("pt-BR"), "Periódicos"]}
              cursor={{ fill: "hsl(var(--accent) / 0.5)" }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} animationDuration={800} animationEasing="ease-out">
              {chartData.map((entry) => (
                <Cell key={entry.rank} fill={RANK_COLORS[entry.rank] || "#888"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-muted-foreground mt-2 text-center tabular-nums">
        Total: {total.toLocaleString("pt-BR")} periódicos
      </p>
    </div>
  );
}
