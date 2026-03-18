import { type Periodico } from "@/data/qualis";

export function exportToCsv(data: Periodico[], filename: string) {
  const header = "Área,ISSN,Título,Classificação";
  const rows = data.map(
    (p) => `"${p.area}","${p.issn}","${p.titulo}","${p.classificacao}"`
  );
  const csv = [header, ...rows].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
