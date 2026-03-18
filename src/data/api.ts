import { loadQualisData, getAreas, getPeriodicosByArea, type Classificacao, type Periodico } from "./qualis";

const API_BASE = "/api";

async function tryFetchJson(url: string): Promise<any | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchAreas(): Promise<string[]> {
  // Try backend API first (works in local dev)
  const data = await tryFetchJson(`${API_BASE}/areas`);
  if (data?.areas) return data.areas;

  // Fallback: client-side xlsx parsing (works in preview/production)
  const allData = await loadQualisData();
  return getAreas(allData);
}

export async function fetchPeriodicosByArea(
  area: string,
  classificacao?: Classificacao | null
): Promise<{ total: number; periodicos: Periodico[] }> {
  // Try backend API first
  const params = new URLSearchParams({ area });
  if (classificacao) params.set("classificacao", classificacao);

  const data = await tryFetchJson(`${API_BASE}/periodicos?${params}`);
  if (data?.periodicos) {
    return {
      total: data.total,
      periodicos: data.periodicos.map((p: any) => ({ ...p, area })),
    };
  }

  // Fallback: client-side
  const allData = await loadQualisData();
  let result = getPeriodicosByArea(allData, area);
  if (classificacao) {
    result = result.filter((p) => p.classificacao === classificacao);
  }
  return { total: result.length, periodicos: result };
}
