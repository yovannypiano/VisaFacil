import { jsPDF } from 'jspdf';
import {
  AnswerMap,
  DS160_STEPS,
  evaluateFullApplication,
  isQuestionVisible,
  parseRepeatableItems,
  QuestionDefinition,
} from '../../shared/ds160Schema';
import { buildCeacTransferBundle } from '../../shared/ceacMapping';

export interface PrintableSummaryInput {
  applicationCode: string;
  title: string;
  clientFullName: string;
  status: string;
  confirmedByApplicant: boolean;
  answers: AnswerMap;
  generatedAt?: string;
}

function escapeHtml(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatQuestionDisplayValue(question: QuestionDefinition, answers: AnswerMap): string {
  if (question.type === 'repeatable_group') {
    const items = parseRepeatableItems(answers[question.id]);
    if (items.length === 0) return 'Ninguno adicional';
    return items
      .map((item, idx) => {
        const parts = (question.repeatableFields || [])
          .map((sf) => {
            const raw = (item[sf.key] || '').trim();
            if (!raw) return '';
            const optLabel = sf.options?.find((o) => o.value === raw)?.label;
            return `${sf.label}: ${optLabel || raw}`;
          })
          .filter(Boolean);
        return `Registro #${idx + 2}: ${parts.length > 0 ? parts.join(' | ') : 'Sin datos'}`;
      })
      .join('\n');
  }

  const rawVal = String(answers[question.id] ?? '').trim();
  if (!rawVal) return question.required ? 'Pendiente' : 'Opcional (sin respuesta)';
  if (question.type === 'yes_no') {
    return rawVal === 'SI' ? 'Sí' : rawVal === 'NO' ? 'No' : rawVal;
  }
  const optLabel = question.options?.find((o) => o.value === rawVal)?.label;
  return optLabel || rawVal;
}

export function buildPrintableSummaryHtml(input: PrintableSummaryInput): string {
  const evaluation = evaluateFullApplication(input.answers);
  const bundle = buildCeacTransferBundle(input.applicationCode, input.answers);
  const ceacByFieldId = new Map(bundle.items.map((item) => [item.internalFieldId, item.transformedCeacValue]));

  const generatedDate = input.generatedAt
    ? new Date(input.generatedAt)
    : new Date();
  const formattedDate = Number.isNaN(generatedDate.getTime())
    ? new Date().toLocaleString('es-MX')
    : generatedDate.toLocaleString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

  const sectionsHtml = DS160_STEPS.map((step, idx) => {
    const visibleQuestions = step.questions.filter((q) => isQuestionVisible(q, input.answers));
    if (visibleQuestions.length === 0) return '';

    const rowsHtml = visibleQuestions
      .map((q) => {
        const displayVal = formatQuestionDisplayValue(q, input.answers);
        const ceacVal =
          q.type === 'repeatable_group' ? '' : (ceacByFieldId.get(q.id) || '').trim();
        const showCeacTag =
          ceacVal &&
          ceacVal.toUpperCase() !== displayVal.toUpperCase() &&
          displayVal !== 'Pendiente' &&
          displayVal !== 'Opcional (sin respuesta)';

        const formattedDisplay = escapeHtml(displayVal).replace(/\n/g, '<br />');
        const ceacBadge = showCeacTag
          ? `<div class="ceac-val">Formato CEAC: <code>${escapeHtml(ceacVal)}</code></div>`
          : '';

        return `
          <tr>
            <td class="q-label">${escapeHtml(q.label)}</td>
            <td class="q-value">
              <div class="${displayVal === 'Pendiente' ? 'pending' : ''}">${formattedDisplay}</div>
              ${ceacBadge}
            </td>
          </tr>
        `;
      })
      .join('');

    return `
      <section class="step-card">
        <div class="step-header">
          <span class="step-num">Paso ${idx + 1}</span>
          <div>
            <div class="step-section">${escapeHtml(step.sectionTitle)}</div>
            <h2>${escapeHtml(step.title)}</h2>
          </div>
        </div>
        <table>
          <tbody>${rowsHtml}</tbody>
        </table>
      </section>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>VisaFácil · Resumen DS-160 · ${escapeHtml(input.applicationCode)}</title>
  <style>
    @page {
      size: letter;
      margin: 14mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 0;
      font-size: 11px;
      line-height: 1.45;
      background: #ffffff;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #1d4ed8;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .brand {
      font-size: 18px;
      font-weight: 800;
      color: #1d4ed8;
      letter-spacing: -0.02em;
    }
    .subtitle {
      font-size: 11px;
      color: #475569;
      margin-top: 2px;
    }
    .meta {
      text-align: right;
      font-size: 10px;
      color: #334155;
    }
    .meta strong { color: #0f172a; }
    .notice {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 6px;
      padding: 8px 10px;
      font-size: 10px;
      color: #1e3a8a;
      margin-bottom: 12px;
    }
    .summary-strip {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-bottom: 14px;
    }
    .kpi {
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 7px 9px;
      background: #f8fafc;
    }
    .kpi-label {
      font-size: 9px;
      text-transform: uppercase;
      font-weight: 700;
      color: #64748b;
    }
    .kpi-value {
      font-size: 13px;
      font-weight: 800;
      color: #0f172a;
      margin-top: 2px;
    }
    .step-card {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      margin-bottom: 11px;
      break-inside: avoid;
      page-break-inside: avoid;
      overflow: hidden;
    }
    .step-header {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #f1f5f9;
      border-bottom: 1px solid #cbd5e1;
      padding: 6px 10px;
    }
    .step-num {
      background: #1d4ed8;
      color: #ffffff;
      font-weight: 800;
      font-size: 9px;
      padding: 2px 6px;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .step-section {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      color: #1d4ed8;
    }
    .step-header h2 {
      font-size: 12px;
      margin: 0;
      color: #0f172a;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    tr {
      border-bottom: 1px solid #f1f5f9;
    }
    tr:last-child {
      border-bottom: none;
    }
    td {
      padding: 5px 10px;
      vertical-align: top;
    }
    .q-label {
      width: 44%;
      font-weight: 600;
      color: #334155;
    }
    .q-value {
      width: 56%;
      color: #0f172a;
      word-break: break-word;
    }
    .pending {
      color: #b45309;
      font-weight: 700;
    }
    .ceac-val {
      margin-top: 2px;
      font-size: 9.5px;
      color: #475569;
    }
    .ceac-val code {
      background: #f1f5f9;
      padding: 1px 4px;
      border-radius: 3px;
      font-family: Consolas, Monaco, monospace;
      color: #0f172a;
    }
    .signature-box {
      margin-top: 16px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .signature-box h3 {
      margin: 0 0 6px 0;
      font-size: 11.5px;
      color: #0f172a;
    }
    .signature-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-top: 26px;
    }
    .sig-line {
      border-top: 1px solid #64748b;
      padding-top: 4px;
      font-size: 10px;
      color: #475569;
      text-align: center;
    }
  </style>
</head>
<body>
  <header class="header">
    <div>
      <div class="brand">VisaFácil</div>
      <div class="subtitle">Resumen de preparación y verificación DS-160</div>
    </div>
    <div class="meta">
      <div><strong>Expediente:</strong> ${escapeHtml(input.applicationCode)}</div>
      <div><strong>Solicitante:</strong> ${escapeHtml(input.clientFullName || input.title)}</div>
      <div><strong>Generado:</strong> ${escapeHtml(formattedDate)}</div>
    </div>
  </header>

  <div class="notice">
    <strong>Aviso importante:</strong> Este PDF es un documento de revisión y respaldo de preparación generado en VisaFácil.
    <strong>No sustituye</strong> la Hoja de Confirmación oficial del formulario DS-160 con código de barras emitida por el Departamento de Estado de EE. UU. en <strong>ceac.state.gov</strong>.
  </div>

  <div class="summary-strip">
    <div class="kpi">
      <div class="kpi-label">Avance del formulario</div>
      <div class="kpi-value">${evaluation.completionPercent}%</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Errores pendientes</div>
      <div class="kpi-value">${evaluation.errors.length}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Advertencias</div>
      <div class="kpi-value">${evaluation.warnings.length}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Confirmación</div>
      <div class="kpi-value">${input.confirmedByApplicant ? 'Confirmado' : 'En revisión'}</div>
    </div>
  </div>

  ${sectionsHtml}

  <div class="signature-box">
    <h3>Visto bueno del solicitante antes de transferir a CEAC</h3>
    <p style="margin:0;color:#475569;font-size:10px;">
      Declaro que he revisado las respuestas contenidas en este resumen y confirmo que coinciden con mis documentos oficiales (pasaporte, fechas e historial) antes de su captura en el portal oficial del Departamento de Estado de EE. UU.
    </p>
    <div class="signature-grid">
      <div class="sig-line">Nombre y firma del solicitante</div>
      <div class="sig-line">Fecha y lugar de revisión</div>
    </div>
  </div>
</body>
</html>`;
}

function normalizePdfText(text: string): string {
  // jsPDF con fuentes estándar Helvetica soporta ISO-8859-1 (á, é, í, ó, ú, ñ, ü, ¿, ¡, «, »).
  // Reemplazamos símbolos tipográficos fuera de Latin-1 (como em-dash o comillas curvas) por equivalentes seguros.
  return String(text ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ');
}

export function buildPdfSummaryDocument(input: PrintableSummaryInput): jsPDF {
  const evaluation = evaluateFullApplication(input.answers);
  const bundle = buildCeacTransferBundle(input.applicationCode, input.answers);
  const ceacByFieldId = new Map(
    bundle.items.map((item) => [item.internalFieldId, item.transformedCeacValue])
  );

  const generatedDate = input.generatedAt ? new Date(input.generatedAt) : new Date();
  const formattedDate = Number.isNaN(generatedDate.getTime())
    ? new Date().toLocaleString('es-MX')
    : generatedDate.toLocaleString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = margin;
    }
  };

  // Encabezado principal
  doc.setFillColor(29, 78, 216);
  doc.rect(margin, y, contentWidth, 16, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('VisaFácil', margin + 4, y + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Resumen de preparación y verificación DS-160', margin + 4, y + 12);

  doc.setFontSize(8.5);
  doc.text(
    normalizePdfText(`Expediente: ${input.applicationCode}`),
    pageWidth - margin - 4,
    y + 5.5,
    { align: 'right' }
  );
  doc.text(
    normalizePdfText(`Solicitante: ${input.clientFullName || input.title}`),
    pageWidth - margin - 4,
    y + 10,
    { align: 'right' }
  );
  doc.text(
    normalizePdfText(`Generado: ${formattedDate}`),
    pageWidth - margin - 4,
    y + 14.2,
    { align: 'right' }
  );
  y += 20;

  // Aviso oficial
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(margin, y, contentWidth, 12, 1.5, 1.5, 'FD');
  doc.setTextColor(30, 58, 138);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  const noticeLines = doc.splitTextToSize(
    normalizePdfText(
      'AVISO IMPORTANTE: Este PDF es un documento de preparación generado en VisaFácil. No sustituye la Hoja de Confirmación oficial del formulario DS-160 con código de barras emitida por ceac.state.gov.'
    ),
    contentWidth - 6
  );
  doc.text(noticeLines, margin + 3, y + 4.8);
  y += 15;

  // Barra de KPIs
  const kpis = [
    { label: 'AVANCE', value: `${evaluation.completionPercent}%` },
    { label: 'ERRORES', value: String(evaluation.errors.length) },
    { label: 'ADVERTENCIAS', value: String(evaluation.warnings.length) },
    { label: 'ESTADO', value: input.confirmedByApplicant ? 'Confirmado' : 'En revisión' },
  ];
  const kpiW = (contentWidth - 6) / 4;
  kpis.forEach((k, idx) => {
    const x = margin + idx * (kpiW + 2);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, y, kpiW, 12, 1.5, 1.5, 'FD');
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(k.label, x + 3, y + 4.5);
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(10);
    doc.text(normalizePdfText(k.value), x + 3, y + 9.8);
  });
  y += 16;

  // Secciones y preguntas visibles
  DS160_STEPS.forEach((step, idx) => {
    const visibleQuestions = step.questions.filter((q) => isQuestionVisible(q, input.answers));
    if (visibleQuestions.length === 0) return;

    ensureSpace(18);
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, y, contentWidth, 8, 'FD');
    doc.setTextColor(29, 78, 216);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(
      normalizePdfText(`PASO ${idx + 1} - ${step.sectionTitle.toUpperCase()}: ${step.title}`),
      margin + 3,
      y + 5.3
    );
    y += 10.5;

    visibleQuestions.forEach((q) => {
      const displayVal = formatQuestionDisplayValue(q, input.answers);
      const ceacVal =
        q.type === 'repeatable_group' ? '' : (ceacByFieldId.get(q.id) || '').trim();
      const showCeac =
        ceacVal &&
        ceacVal.toUpperCase() !== displayVal.toUpperCase() &&
        displayVal !== 'Pendiente' &&
        displayVal !== 'Opcional (sin respuesta)';

      const labelLines = doc.splitTextToSize(normalizePdfText(`${q.label}:`), contentWidth - 4);
      const valLines = doc.splitTextToSize(normalizePdfText(displayVal), contentWidth - 6);
      const ceacLines = showCeac
        ? doc.splitTextToSize(normalizePdfText(`Formato CEAC: ${ceacVal}`), contentWidth - 6)
        : [];

      const blockHeight =
        labelLines.length * 3.8 + valLines.length * 4 + ceacLines.length * 3.6 + 3;
      ensureSpace(blockHeight);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(51, 65, 85);
      doc.text(labelLines, margin + 2, y);
      y += labelLines.length * 3.8;

      doc.setFont('helvetica', displayVal === 'Pendiente' ? 'bold' : 'normal');
      doc.setFontSize(8.8);
      if (displayVal === 'Pendiente') {
        doc.setTextColor(180, 83, 9);
      } else {
        doc.setTextColor(15, 23, 42);
      }
      doc.text(valLines, margin + 4, y);
      y += valLines.length * 4;

      if (ceacLines.length > 0) {
        doc.setFont('courier', 'normal');
        doc.setFontSize(7.8);
        doc.setTextColor(71, 85, 105);
        doc.text(ceacLines, margin + 4, y);
        y += ceacLines.length * 3.6;
      }

      doc.setDrawColor(241, 245, 249);
      doc.line(margin + 1, y - 0.8, pageWidth - margin - 1, y - 0.8);
      y += 2.2;
    });

    y += 2;
  });

  // Recuadro de visto bueno / firma
  ensureSpace(32);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 28, 1.5, 1.5, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('Visto bueno del solicitante antes de transferir a CEAC', margin + 4, y + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  const declLines = doc.splitTextToSize(
    normalizePdfText(
      'Declaro que he revisado las respuestas contenidas en este resumen y confirmo que coinciden con mis documentos oficiales antes de su captura en el portal oficial del Departamento de Estado de EE. UU.'
    ),
    contentWidth - 8
  );
  doc.text(declLines, margin + 4, y + 10);

  doc.setDrawColor(100, 116, 139);
  doc.line(margin + 8, y + 22, margin + contentWidth / 2 - 6, y + 22);
  doc.line(margin + contentWidth / 2 + 6, y + 22, pageWidth - margin - 8, y + 22);
  doc.setFontSize(7.5);
  doc.text('Nombre y firma del solicitante', margin + contentWidth / 4, y + 25.8, {
    align: 'center',
  });
  doc.text('Fecha y lugar de revisión', margin + (contentWidth * 3) / 4, y + 25.8, {
    align: 'center',
  });

  // Numeración de páginas
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      normalizePdfText(`VisaFácil · Expediente ${input.applicationCode} · Página ${p} de ${totalPages}`),
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  return doc;
}

export function downloadPdfSummary(input: PrintableSummaryInput): void {
  const doc = buildPdfSummaryDocument(input);
  const safeCode = (input.applicationCode || 'DS160').replace(/[^A-Za-z0-9_-]/g, '');
  doc.save(`VisaFacil-Resumen-${safeCode}.pdf`);
}

export function openPrintablePdfSummary(input: PrintableSummaryInput): void {
  downloadPdfSummary(input);
}
