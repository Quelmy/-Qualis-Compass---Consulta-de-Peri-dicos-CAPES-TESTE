import * as XLSX from "xlsx";

export type Classificacao = "A1" | "A2" | "A3" | "A4" | "B1" | "B2" | "B3" | "B4" | "B5" | "C";

export interface Periodico {
  area: string;
  issn: string;
  titulo: string;
  classificacao: Classificacao;
}

export const CLASSIFICACOES: Classificacao[] = ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "B5", "C"];

let cachedData: Periodico[] | null = null;

export async function loadQualisData(): Promise<Periodico[]> {
  if (cachedData) return cachedData;

  const response = await fetch("/data/classificacoes.xlsx");
  const buffer = await response.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);

  // Detect column names (case-insensitive, flexible)
  const firstRow = rows[0] || {};
  const keys = Object.keys(firstRow);

  const findCol = (candidates: string[]) =>
    keys.find((k) => candidates.some((c) => k.toLowerCase().includes(c.toLowerCase()))) || "";

  const areaCol = findCol(["área", "area", "Área de Avaliação"]);
  const issnCol = findCol(["issn", "ISSN"]);
  const tituloCol = findCol(["título", "titulo", "Título"]);
  const classificacaoCol = findCol(["estrato", "classificação", "classificacao", "Qualis", "qualis"]);

  console.log("Detected columns:", { areaCol, issnCol, tituloCol, classificacaoCol });
  console.log("Sample row:", firstRow);

  cachedData = rows
    .filter((row) => row[classificacaoCol] && row[areaCol])
    .map((row) => ({
      area: String(row[areaCol] || "").trim(),
      issn: String(row[issnCol] || "").trim(),
      titulo: String(row[tituloCol] || "").trim(),
      classificacao: String(row[classificacaoCol] || "").trim() as Classificacao,
    }));

  return cachedData;
}

export function getAreas(data: Periodico[]): string[] {
  return [...new Set(data.map((p) => p.area))].sort();
}

export function getPeriodicosByArea(data: Periodico[], area: string): Periodico[] {
  return data.filter((p) => p.area === area);
}

export function getDistribuicao(periodicos: Periodico[]): Record<Classificacao, number> {
  const dist = Object.fromEntries(CLASSIFICACOES.map((c) => [c, 0])) as Record<Classificacao, number>;
  periodicos.forEach((p) => {
    if (dist[p.classificacao] !== undefined) {
      dist[p.classificacao]++;
    }
  });
  return dist;
}
