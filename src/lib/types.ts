export type BrandType =
  | 'Dell'
  | 'Lenovo'
  | 'HP'
  | 'Note do Cliente'
  | 'Sem Notebook'
  | 'Outros';

export type ScopeType = 'all' | 'active' | 'in_use';

export type StatusFilterType =
  | ''
  | 'ativo'
  | 'desligado'
  | 'devolvido'
  | 'pendencia_serie'
  | 'serie_duplicada'
  | 'desligado_sem_dev';

export interface NotebookRecord {
  id: number;
  nome: string;
  cargo: string;
  roleGroup: string;
  admissao: string;
  desligamento: string;
  contratante: string;
  esc: string;
  area: string;
  un: string;
  modeloRaw: string;
  modelo: string;
  marca: BrandType;
  serie: string;
  entrega: string;
  devolucao: string;
  isExCollab: boolean;
  hasNotebook: boolean;
  isDevolvido: boolean;
}

export type SortKey =
  | 'nome'
  | 'cargo'
  | 'area'
  | 'marca'
  | 'modelo'
  | 'serie'
  | 'entrega';

export interface SortState {
  key: SortKey;
  dir: 1 | -1;
}
