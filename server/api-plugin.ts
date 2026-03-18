import type { Plugin } from "vite";
import * as XLSX from "xlsx";
import { readFileSync } from "fs";
import { resolve } from "path";

interface Periodico {
  area: string;
  issn: string;
  titulo: string;
  classificacao: string;
}

let cachedData: Periodico[] | null = null;

function loadData(): Periodico[] {
  if (cachedData) return cachedData;

  const filePath = resolve(process.cwd(), "public/data/classificacoes.xlsx");
  const buffer = readFileSync(filePath);
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);

  const keys = Object.keys(rows[0] || {});
  const findCol = (candidates: string[]) =>
    keys.find((k) => candidates.some((c) => k.toLowerCase().includes(c.toLowerCase()))) || "";

  const areaCol = findCol(["área", "area", "Área de Avaliação"]);
  const issnCol = findCol(["issn", "ISSN"]);
  const tituloCol = findCol(["título", "titulo", "Título"]);
  const classificacaoCol = findCol(["estrato", "classificação", "classificacao", "Qualis", "qualis"]);

  cachedData = rows
    .filter((row) => row[classificacaoCol] && row[areaCol])
    .map((row) => ({
      area: String(row[areaCol] || "").trim(),
      issn: String(row[issnCol] || "").trim(),
      titulo: String(row[tituloCol] || "").trim(),
      classificacao: String(row[classificacaoCol] || "").trim(),
    }));

  return cachedData;
}

function jsonResponse(data: unknown, status = 200) {
  return {
    status,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}

export function apiPlugin(): Plugin {
  return {
    name: "qualis-api",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url || "", `http://${req.headers.host}`);

        // GET /api/areas — lista todas as áreas disponíveis
        if (url.pathname === "/api/areas" && req.method === "GET") {
          const data = loadData();
          const areas = [...new Set(data.map((p) => p.area))].sort();
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ areas }));
          return;
        }

        // GET /api/periodicos?area=X&classificacao=Y
        // - Busca periódicos por área (título, ISSN, classificação)
        // - Opcionalmente filtra por classificação
        if (url.pathname === "/api/periodicos" && req.method === "GET") {
          const area = url.searchParams.get("area");
          if (!area) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Parâmetro 'area' é obrigatório" }));
            return;
          }

          const data = loadData();
          let result = data.filter((p) => p.area === area);

          const classificacao = url.searchParams.get("classificacao");
          if (classificacao) {
            result = result.filter((p) => p.classificacao === classificacao);
          }

          const periodicos = result.map((p) => ({
            titulo: p.titulo,
            issn: p.issn,
            classificacao: p.classificacao,
          }));

          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ total: periodicos.length, periodicos }));
          return;
        }

        next();
      });
    },
  };
}
