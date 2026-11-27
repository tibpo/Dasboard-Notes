import { BrandType, NotebookRecord } from './types';

export function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function detectBrand(modelo: string): BrandType {
  const m = (modelo || '').toUpperCase().trim();
  if (!m) return 'Sem Notebook';
  if (m.includes('DELL')) return 'Dell';
  if (m.includes('LENOVO') || m.includes('THINKPAD')) return 'Lenovo';
  if (m.includes('HP')) return 'HP';
  if (m.includes('CLIENTE')) return 'Note do Cliente';
  return 'Outros';
}

export function normalizeModel(modelo: string): string {
  const m = (modelo || '').toUpperCase().replace(/\s+/g, ' ').trim();
  if (!m) return 'Sem Notebook';
  if (m.includes('E5480')) return 'Dell Latitude E5480 i5';
  if (m.includes('E5470')) return 'Dell Latitude E5470 i5';
  if (m.includes('5410')) return 'Dell Latitude 5410';
  if (m.includes('3410')) return 'Dell Latitude 3410';
  if (m.includes('3530')) return 'Dell Inspiron i5 3530';
  if (m.includes('3520')) return 'Dell Inspiron i5 3520';
  if (m === 'NOTEBOOK - DELL' || m === 'NOTEBOOK - DELL -' || m === 'DELL') {
    return 'Dell (Modelo não especificado)';
  }
  if (m.includes('T480')) return 'Lenovo ThinkPad T480 i5';
  if (m.includes('X1')) return 'Lenovo ThinkPad X1 i7';
  if (m.includes('T14')) return 'Lenovo ThinkPad T14';
  if (m.includes('THINKPAD')) return 'Lenovo ThinkPad (Outro)';
  if (m.includes('HP') && m.includes('480')) return 'HP 480';
  if (m.includes('CLIENTE')) return 'Notebook do Cliente';
  return m;
}

export function classifyRole(cargo: string): string {
  const c = (cargo || '')
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  if (!c) return 'Não Informado';
  if (c.includes('SOCIO') || c.includes('SOCIA')) return 'Sócio(a)';
  if (c.includes('GERENTE')) return 'Gerente';
  if (c.includes('ESPECIALISTA')) return 'Especialista';
  if (c.includes('ANALISTA')) return 'Analista';
  if (c.includes('ASSISTENTE')) return 'Assistente';
  if (c.includes('AUXILIAR')) return 'Auxiliar';
  if (c.includes('TRAINEE')) return 'Trainee';
  if (c.includes('EX COLABORADOR')) return 'Ex-Colaborador';
  return 'Outros';
}

export function normalizeArea(area: string): string {
  const a = (area || '').toUpperCase().trim();
  if (!a) return 'Não Informada';
  const map: Record<string, string> = {
    CONTABIL: 'Contábil',
    FISCAL: 'Fiscal',
    TRABALHISTA: 'Trabalhista',
    FINANCEIRO: 'Financeiro',
    BACKOFFICE: 'Backoffice',
    SOCIETARIO: 'Societário',
  };
  return map[a] || a;
}

export function formatDate(d: string): string {
  if (!d) return '—';
  const parts = d.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return d;
}

export function getInitials(name: string): string {
  const clean = (name || '').split('/')[0].trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function parseNotebookCSV(csvText: string): {
  records: NotebookRecord[];
  duplicateSerialsMap: Map<string, NotebookRecord[]>;
} {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const records: NotebookRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    const nome = (cols[0] || '').trim();
    if (!nome || nome.toUpperCase().startsWith('LEGENDA')) continue;

    const cargo = (cols[1] || '').trim();
    const admissao = (cols[2] || '').trim();
    const desligamento = (cols[3] || '').trim();
    const contratante = (cols[4] || '').trim() || 'Não Informada';
    const esc = (cols[5] || '').trim();
    const areaRaw = (cols[6] || '').trim();
    const un = (cols[7] || '').trim();
    const modeloRaw = (cols[8] || '').trim();
    const serie = (cols[9] || '').trim();
    const entrega = (cols[10] || '').trim();
    const devolucao = (cols[11] || '').trim();

    const marca = detectBrand(modeloRaw);
    const modeloNorm = normalizeModel(modeloRaw);
    const area = normalizeArea(areaRaw);
    const roleGroup = classifyRole(cargo);
    const isExCollab =
      Boolean(desligamento) ||
      cargo.toUpperCase().includes('EX COLABORADOR') ||
      nome.toUpperCase().includes('EX COLABORADOR');
    const hasNotebook = marca !== 'Sem Notebook';

    records.push({
      id: i,
      nome,
      cargo: cargo || 'Não Informado',
      roleGroup,
      admissao,
      desligamento,
      contratante,
      esc,
      area,
      un,
      modeloRaw,
      modelo: modeloNorm,
      marca,
      serie,
      entrega,
      devolucao,
      isExCollab,
      hasNotebook,
      isDevolvido: Boolean(devolucao),
    });
  }

  const duplicateSerialsMap = new Map<string, NotebookRecord[]>();
  const serialCounter = new Map<string, NotebookRecord[]>();
  for (const r of records) {
    if (!r.serie) continue;
    const key = r.serie.toUpperCase().trim();
    if (!serialCounter.has(key)) serialCounter.set(key, []);
    serialCounter.get(key)!.push(r);
  }
  for (const [k, list] of serialCounter.entries()) {
    if (list.length > 1) duplicateSerialsMap.set(k, list);
  }

  return { records, duplicateSerialsMap };
}

export function exportRecordsToCSV(rows: NotebookRecord[]): void {
  const headers = [
    'NOME',
    'CARGO',
    'AREA',
    'CONTRATANTE',
    'STATUS',
    'MARCA',
    'MODELO',
    'Nº SERIE',
    'DATA ENTREGA',
    'DATA DEVOLUCAO',
  ];
  const csvLines = [headers.join(',')];

  for (const r of rows) {
    const vals = [
      r.nome,
      r.cargo,
      r.area,
      r.contratante,
      r.isExCollab ? 'Desligado' : 'Ativo',
      r.marca,
      r.modeloRaw || 'Sem Notebook',
      r.serie,
      r.entrega,
      r.devolucao,
    ].map((v) => `"${(v || '').replace(/"/g, '""')}"`);
    csvLines.push(vals.join(','));
  }

  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'inventario-notebooks-filtrado.csv';
  a.click();
  URL.revokeObjectURL(url);
}
