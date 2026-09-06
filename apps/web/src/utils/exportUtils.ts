/**
 * Utilities for exporting data to CSV/Excel, triggering Print/PDF view, and formatting TR dates.
 */

export const formatDateTimeTR = (dateStr: string) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: dateStr.includes('T') ? '2-digit' : undefined,
    minute: dateStr.includes('T') ? '2-digit' : undefined,
  });
};

// Export tabular array data to UTF-8 BOM CSV (Opens directly in Excel with full Turkish character support)
export const exportToCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent =
    '\uFEFF' + // UTF-8 BOM
    [headers.map(escapeCell).join(';'), ...rows.map((row) => row.map(escapeCell).join(';'))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Trigger Print View (HTML Print to PDF) with Corporate Styled Header
export const exportToPDFPrint = (
  title: string,
  htmlContent: string,
  options?: { hideDefaultHeader?: boolean }
) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  // Clean raw file strings (e.g. Hakedis_Icmal_Cetveli -> Hakediş İcmal Cetveli)
  const displayTitle = title
    .replace(/_/g, ' ')
    .replace(/Period/g, 'Dönem')
    .trim();

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${displayTitle}</title>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif; padding: 24px; color: #1e293b; line-height: 1.5; }
          .document-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #f06e5b; padding-bottom: 12px; margin-bottom: 24px; }
          .document-title { color: #0f172a; font-size: 20px; font-weight: 800; margin: 0; }
          .document-subtitle { color: #64748b; font-size: 11px; margin-top: 4px; }
          .company-logo { font-size: 16px; font-weight: 900; color: #f06e5b; letter-spacing: -0.5px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
          th { background-color: #f8fafc; border: 1px solid #cbd5e1; padding: 8px; text-align: left; font-weight: bold; }
          td { border: 1px solid #e2e8f0; padding: 8px; }
          tr:nth-child(even) { background-color: #f8fafc; }
          .footer { margin-top: 36px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; display: flex; justify-content: space-between; }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        ${
          !options?.hideDefaultHeader
            ? `
          <div class="document-header">
            <div>
              <h1 class="document-title">${displayTitle}</h1>
              <div class="document-subtitle">ConstructERP Resmi Sistem Raporu — Tarih: ${new Date().toLocaleDateString('tr-TR')}</div>
            </div>
            <div style="text-align: right;">
              <div class="company-logo">🏗️ ConstructERP</div>
              <div style="font-size: 10px; color: #94a3b8; font-weight: 600;">Saha & Hakediş Yönetim Modülü</div>
            </div>
          </div>
        `
            : ''
        }
        ${htmlContent}
        <div class="footer">
          <span>ConstructERP Kurumsal Saha Yönetim Portalı</span>
          <span>Basım Tarihi: ${new Date().toLocaleDateString('tr-TR')} — Belge Kodu: CERP-${Math.floor(Math.random() * 899999 + 100000)}</span>
        </div>
        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

export const getLiveDateTimeLocal = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};
