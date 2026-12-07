// Utilidades para el informe del examen: Calibri 11, interlineado 1,5, márgenes sup/inf 3 cm, izq 4 cm, der 2 cm,
// número de página abajo a la derecha (tamaño 9). Las tablas usan Calibri 9 a espacio simple para caber en el ancho útil.
const D = require('C:/Users/Central Gamer/AppData/Roaming/npm/node_modules/docx');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle,
  Footer, PageNumber, ShadingType, HeadingLevel, TableOfContents, PageBreak, VerticalAlign, TabStopType, LevelFormat, ImageRun
} = D;
const fs = require('fs');

const CM = 567;
const FONT = 'Calibri';
const ANCHO = 12240 - 4 * CM - 2 * CM; // Carta: ancho útil en twips (8838)

function runs(texto, base = {}) {
  // **negrita** y _cursiva_ simples
  const partes = [];
  const re = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`)/g;
  let ultimo = 0, m;
  while ((m = re.exec(texto)) !== null) {
    if (m.index > ultimo) partes.push(new TextRun({ text: texto.slice(ultimo, m.index), font: FONT, ...base }));
    const t = m[0];
    if (t.startsWith('`')) partes.push(new TextRun({ text: t.slice(1, -1), font: 'Consolas', ...base, size: Math.max(16, (base.size ?? 22) - 2) }));
    else if (t.startsWith('**')) partes.push(new TextRun({ text: t.slice(2, -2), bold: true, font: FONT, ...base }));
    else partes.push(new TextRun({ text: t.slice(2, -2), italics: true, font: FONT, ...base }));
    ultimo = m.index + t.length;
  }
  if (ultimo < texto.length) partes.push(new TextRun({ text: texto.slice(ultimo), font: FONT, ...base }));
  return partes;
}

const p = (texto, opts = {}) => new Paragraph({
  children: runs(texto, { size: 22 }),
  spacing: { line: 360, after: 120 },
  alignment: opts.align ?? AlignmentType.JUSTIFIED,
  ...opts.extra
});
const h1 = (t, saltoPagina = true) => new Paragraph({
  heading: HeadingLevel.HEADING_1, pageBreakBefore: saltoPagina,
  children: [new TextRun({ text: t, bold: true, font: FONT, size: 28 })], spacing: { line: 360, before: 120, after: 160 }
});
const h2 = t => new Paragraph({
  heading: HeadingLevel.HEADING_2, keepNext: true,
  children: [new TextRun({ text: t, bold: true, font: FONT, size: 24 })], spacing: { line: 360, before: 160, after: 100 }
});
const h3 = t => new Paragraph({
  heading: HeadingLevel.HEADING_3, keepNext: true,
  children: [new TextRun({ text: t, bold: true, italics: true, font: FONT, size: 22 })], spacing: { line: 360, before: 100, after: 80 }
});
const punto = (t, nivel = 0) => new Paragraph({
  numbering: { reference: 'vinetas', level: nivel }, children: runs(t, { size: 22 }), spacing: { line: 360, after: 60 }, alignment: AlignmentType.JUSTIFIED
});
const leyenda = t => new Paragraph({
  children: runs(t, { size: 18, italics: true }), spacing: { line: 240, before: 60, after: 160 }, alignment: AlignmentType.LEFT
});

const borde = { style: BorderStyle.SINGLE, size: 4, color: '808080' };
const bordes = { top: borde, bottom: borde, left: borde, right: borde };

function tabla(encabezados, filas, anchos, opts = {}) {
  const total = anchos.reduce((a, b) => a + b, 0);
  const esc = anchos.map(a => Math.round(a * ANCHO / total));
  const dif = ANCHO - esc.reduce((a, b) => a + b, 0); esc[esc.length - 1] += dif;
  const tam = opts.size ?? 17;
  const celda = (texto, i, cab, fondo) => new TableCell({
    width: { size: esc[i], type: WidthType.DXA }, borders: bordes, verticalAlign: VerticalAlign.CENTER,
    shading: cab ? { fill: '4B2E1E', type: ShadingType.CLEAR, color: 'auto' } : (fondo ? { fill: fondo, type: ShadingType.CLEAR, color: 'auto' } : undefined),
    margins: { top: 30, bottom: 30, left: 70, right: 70 },
    children: String(texto).split('\n').map(l => new Paragraph({
      spacing: { line: 240, after: 0 }, alignment: opts.centrar?.includes(i) ? AlignmentType.CENTER : AlignmentType.LEFT,
      children: cab ? [new TextRun({ text: l, bold: true, color: 'FFFFFF', font: FONT, size: tam })] : runs(l, { size: tam })
    }))
  });
  const colorEstado = t => {
    const s = String(t);
    if (/^(Prueba v[aá]lida|Completada|Aceptado|Cerrado|Aprobada|Pasa|OK|Cumple|Aprobado)/i.test(s)) return 'E2F0D9';
    if (/^(Fallida|Rechazado|Falla|Abierto|No cumple)/i.test(s)) return 'F8D7DA';
    if (/^(Condicionado|Parcial|Pendiente)/i.test(s)) return 'FFF2CC';
    return undefined;
  };
  return new Table({
    width: { size: ANCHO, type: WidthType.DXA }, columnWidths: esc,
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: encabezados.map((t, i) => celda(t, i, true)) }),
      ...filas.map(f => new TableRow({ cantSplit: true, children: f.map((t, i) => celda(t, i, false, opts.estado?.includes(i) ? colorEstado(t) : undefined)) }))
    ]
  });
}

// Imagen centrada (PNG) escalada al ancho útil; la leyenda va debajo.
function figura(ruta, anchoMax = 540) {
  const b = fs.readFileSync(ruta);
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  const ancho = Math.min(anchoMax, w), alto = Math.round(h * ancho / w);
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80, after: 40, line: 240 }, keepNext: true,
    children: [new ImageRun({ type: 'png', data: b, transformation: { width: ancho, height: alto }, altText: { title: 'Figura', description: ruta, name: 'fig' } })] });
}
// Bloque de código monoespaciado
function codigo(lineas) {
  return lineas.map((l, i) => new Paragraph({ spacing: { line: 240, after: 0 }, keepLines: true,
    shading: { type: ShadingType.CLEAR, fill: 'F2F2F2', color: 'auto' },
    children: [new TextRun({ text: l === '' ? ' ' : l, font: 'Consolas', size: 17 })] }));
}

function documento(hijos, titulo) {
  return new Document({
    creator: 'Equipo CoffeeFlow', title: titulo, language: 'es-CL',
    styles: {
      default: { document: { run: { font: FONT, size: 22 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 28, bold: true }, paragraph: { outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 24, bold: true }, paragraph: { outlineLevel: 1 } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 22, bold: true, italics: true }, paragraph: { outlineLevel: 2 } }
      ]
    },
    numbering: { config: [{ reference: 'vinetas', levels: [
      { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 283 } } } },
      { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1134, hanging: 283 } } } }
    ] }] },
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 3 * CM, bottom: 3 * CM, left: 4 * CM, right: 2 * CM, footer: 850 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18 })] })] }) },
      children: hijos
    }]
  });
}

module.exports = { figura, codigo, D, p, h1, h2, h3, punto, leyenda, tabla, documento, runs, FONT, ANCHO, Packer, Paragraph, TextRun, AlignmentType, TableOfContents, PageBreak, CM };
