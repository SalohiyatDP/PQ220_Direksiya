// Client tomonida ma'lumotlarni Excel (.xls) va PDF (chop etish) ga eksport qilish.
// Tashqi kutubxonasiz ishlaydi.

function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function triggerDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Excel (.xls) - HTML jadval ko'rinishida (Excel ochadi, kirill/lotin qo'llab-quvvatlanadi)
export function downloadExcel(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const thead = `<tr>${headers
    .map((h) => `<th style="background:#e5edff;border:1px solid #999;padding:4px">${esc(h)}</th>`)
    .join("")}</tr>`;
  const tbody = rows
    .map(
      (r) =>
        `<tr>${r
          .map((c) => `<td style="border:1px solid #ccc;padding:4px">${esc(c)}</td>`)
          .join("")}</tr>`
    )
    .join("");
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table>${thead}${tbody}</table></body></html>`;
  const blob = new Blob(["\ufeff" + html], {
    type: "application/vnd.ms-excel;charset=utf-8",
  });
  triggerDownload(blob, `${filename}.xls`);
}

// PDF - chop etish oynasi orqali (brauzerning "PDF sifatida saqlash" imkoniyati)
export function printPdf(
  title: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const w = window.open("", "_blank");
  if (!w) {
    alert("Iltimos, qalqib chiquvchi oynalarga ruxsat bering.");
    return;
  }
  const thead = `<tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>`;
  const tbody = rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
    .join("");
  const style = `
    @page { size: A4 landscape; margin: 8mm; }
    * { font-family: Arial, sans-serif; }
    body { font-size: 8px; color: #111; }
    h1 { font-size: 13px; margin: 0 0 8px; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #999; padding: 3px 4px; text-align: left; }
    th { background: #e5edff; }
    tr:nth-child(even) td { background: #f7f7f7; }
  `;
  w.document.write(
    `<html><head><meta charset="utf-8"><title>${esc(
      title
    )}</title><style>${style}</style></head><body><h1>${esc(
      title
    )}</h1><table>${thead}${tbody}</table><script>window.onload=function(){setTimeout(function(){window.print();},300);};<\/script></body></html>`
  );
  w.document.close();
}
