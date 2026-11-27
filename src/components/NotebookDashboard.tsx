'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Laptop,
  Upload,
  Download,
  AlertTriangle,
  Search,
  X,
  RotateCcw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Monitor,
  Cpu,
  HardDrive,
  Briefcase,
  UserX,
  CheckCircle2,
  LayoutDashboard,
  TrendingUp,
  PieChart,
  Layers,
  Users,
  Bell,
  ShieldCheck,
  FileSpreadsheet,
  Maximize2,
  Minimize2,
  Repeat,
  LogOut,
  Tag,
} from 'lucide-react';
import { RAW_CSV } from '@/lib/rawData';
import {
  exportRecordsToCSV,
  formatDate,
  getInitials,
  parseNotebookCSV,
} from '@/lib/csvParser';
import {
  BrandType,
  NotebookRecord,
  ScopeType,
  SortKey,
  SortState,
  StatusFilterType,
} from '@/lib/types';
import { BRAND_PALETTE, TOTAL_KPI_COLOR } from '@/lib/colors';
import ChartsSection from './ChartsSection';
import DetailModal, { getBrandBadgeClass } from './DetailModal';

const SPARKLINE_PATHS = [
  'M2 24 C14 22, 20 14, 32 16 C44 18, 52 8, 72 4',
  'M2 22 C16 24, 24 12, 38 14 C50 15, 58 6, 72 5',
  'M2 25 C14 19, 26 21, 40 12 C52 7, 60 10, 72 4',
  'M2 23 C18 20, 28 16, 42 17 C54 18, 62 8, 72 6',
  'M2 24 C15 24, 28 18, 42 14 C55 11, 63 12, 72 7',
  'M2 18 C16 20, 28 14, 42 16 C56 18, 64 11, 72 9',
];

function MiniSparkline({ color, idx }: { color: string; idx: number }) {
  const d = SPARKLINE_PATHS[idx % SPARKLINE_PATHS.length];
  const gradId = `spark-grad-${idx}`;
  return (
    <svg
      className="kpi-sparkline"
      viewBox="0 0 74 30"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.38" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={`${d} L72 29 L2 29 Z`} fill={`url(#${gradId})`} />
      <path
        d={d}
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function NotebookDashboard() {
  const initialParsed = useMemo(() => parseNotebookCSV(RAW_CSV), []);

  const [allRecords, setAllRecords] = useState<NotebookRecord[]>(
    initialParsed.records
  );
  const [duplicateSerialsMap, setDuplicateSerialsMap] = useState<
    Map<string, NotebookRecord[]>
  >(initialParsed.duplicateSerialsMap);

  const [activeNav, setActiveNav] = useState<string>('top');
  const [scope, setScope] = useState<ScopeType>('all');
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [modelFilter, setModelFilter] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterType>('');
  const [sortState, setSortState] = useState<SortState>({
    key: 'nome',
    dir: 1,
  });

  const [tableExpanded, setTableExpanded] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<NotebookRecord | null>(
    null
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const tableSectionRef = useRef<HTMLElement | null>(null);
  const auditSectionRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Atalho Ctrl+K / Cmd+K para focar na busca global
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const scopeCounts = useMemo(
    () => ({
      all: allRecords.length,
      active: allRecords.filter((r) => !r.isExCollab).length,
      in_use: allRecords.filter((r) => r.hasNotebook && !r.isDevolvido).length,
    }),
    [allRecords]
  );

  const areas = useMemo(
    () =>
      [...new Set(allRecords.map((r) => r.area))].sort((a, b) =>
        a.localeCompare(b, 'pt-BR')
      ),
    [allRecords]
  );

  const companies = useMemo(
    () =>
      [...new Set(allRecords.map((r) => r.contratante))].sort((a, b) =>
        a.localeCompare(b, 'pt-BR')
      ),
    [allRecords]
  );

  const scopedRecords = useMemo(() => {
    if (scope === 'active') return allRecords.filter((r) => !r.isExCollab);
    if (scope === 'in_use')
      return allRecords.filter((r) => r.hasNotebook && !r.isDevolvido);
    return allRecords;
  }, [allRecords, scope]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedRecords.filter((r) => {
      if (brandFilter && r.marca !== brandFilter) return false;
      if (modelFilter && r.modelo !== modelFilter) return false;
      if (areaFilter && r.area !== areaFilter) return false;
      if (companyFilter && r.contratante !== companyFilter) return false;

      if (statusFilter === 'ativo' && r.isExCollab) return false;
      if (statusFilter === 'desligado' && !r.isExCollab) return false;
      if (statusFilter === 'devolvido' && !r.isDevolvido) return false;
      if (
        statusFilter === 'pendencia_serie' &&
        !(r.hasNotebook && r.marca !== 'Note do Cliente' && !r.serie)
      )
        return false;
      if (
        statusFilter === 'serie_duplicada' &&
        !(r.serie && duplicateSerialsMap.has(r.serie.toUpperCase().trim()))
      )
        return false;
      if (
        statusFilter === 'desligado_sem_dev' &&
        !(r.isExCollab && r.hasNotebook && !r.isDevolvido)
      )
        return false;

      if (q) {
        const hay =
          `${r.nome} ${r.cargo} ${r.modelo} ${r.modeloRaw} ${r.marca} ${r.serie} ${r.area} ${r.contratante}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    scopedRecords,
    search,
    brandFilter,
    modelFilter,
    areaFilter,
    companyFilter,
    statusFilter,
    duplicateSerialsMap,
  ]);

  const sortedRecords = useMemo(() => {
    return [...filteredRecords].sort((a, b) => {
      const va = (a[sortState.key] || '').toString().toLowerCase();
      const vb = (b[sortState.key] || '').toString().toLowerCase();
      return va.localeCompare(vb, 'pt-BR') * sortState.dir;
    });
  }, [filteredRecords, sortState]);

  // Cards KPI com ondas luminosas estilo Finovate
  const kpiCards = useMemo(() => {
    const withNotebook = scopedRecords.filter((r) => r.hasNotebook);
    const totalNotebooks = withNotebook.length;
    const totalPeople = scopedRecords.length;

    const dell = scopedRecords.filter((r) => r.marca === 'Dell').length;
    const lenovo = scopedRecords.filter((r) => r.marca === 'Lenovo').length;
    const hp = scopedRecords.filter((r) => r.marca === 'HP').length;
    const cliente = scopedRecords.filter(
      (r) => r.marca === 'Note do Cliente'
    ).length;
    const sem = scopedRecords.filter((r) => r.marca === 'Sem Notebook').length;

    const pctNote = (n: number) =>
      totalNotebooks > 0 ? ((n / totalNotebooks) * 100).toFixed(1) : '0.0';
    const pctTeam = (n: number) =>
      totalPeople > 0 ? ((n / totalPeople) * 100).toFixed(1) : '0.0';

    return [
      {
        label: 'Total Notebooks',
        value: totalNotebooks,
        pct: `↑ ${pctTeam(totalNotebooks)}%`,
        sub: `de ${totalPeople} colaboradores`,
        palette: TOTAL_KPI_COLOR,
        filter: '',
        icon: <Laptop size={19} />,
      },
      {
        label: 'Dell',
        value: dell,
        pct: `${pctNote(dell)}%`,
        sub: 'da frota de notes',
        palette: BRAND_PALETTE.Dell,
        filter: 'Dell',
        icon: <Monitor size={19} />,
      },
      {
        label: 'Lenovo',
        value: lenovo,
        pct: `${pctNote(lenovo)}%`,
        sub: 'da frota de notes',
        palette: BRAND_PALETTE.Lenovo,
        filter: 'Lenovo',
        icon: <Cpu size={19} />,
      },
      {
        label: 'HP',
        value: hp,
        pct: `${pctNote(hp)}%`,
        sub: 'da frota de notes',
        palette: BRAND_PALETTE.HP,
        filter: 'HP',
        icon: <HardDrive size={19} />,
      },
      {
        label: 'Note do Cliente',
        value: cliente,
        pct: `${pctNote(cliente)}%`,
        sub: 'equipamento externo',
        palette: BRAND_PALETTE['Note do Cliente'],
        filter: 'Note do Cliente',
        icon: <Briefcase size={19} />,
      },
      {
        label: 'Sem Notebook',
        value: sem,
        pct: `${pctTeam(sem)}%`,
        sub: 'do quadro total',
        palette: BRAND_PALETTE['Sem Notebook'],
        filter: 'Sem Notebook',
        icon: <UserX size={19} />,
      },
    ];
  }, [scopedRecords]);

  // Resumo de pendências para notificações e feed lateral
  const alertsSummary = useMemo(() => {
    const missingSerial = scopedRecords.filter(
      (r) => r.hasNotebook && r.marca !== 'Note do Cliente' && !r.serie
    );
    const exNoReturn = scopedRecords.filter(
      (r) => r.isExCollab && r.hasNotebook && !r.isDevolvido
    );
    const dupSerialRecords = scopedRecords.filter(
      (r) => r.serie && duplicateSerialsMap.has(r.serie.toUpperCase().trim())
    );
    const totalIssues =
      duplicateSerialsMap.size + missingSerial.length + exNoReturn.length;

    return {
      missingSerial,
      exNoReturn,
      dupSerialRecords,
      totalIssues,
    };
  }, [scopedRecords, duplicateSerialsMap]);

  const navigateToSection = (navId: string, elementId?: string) => {
    setActiveNav(navId);
    if (!elementId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(elementId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleBrand = (brand: string) => {
    if (brand === '') {
      setBrandFilter('');
      return;
    }
    setBrandFilter((prev) => (prev === brand ? '' : brand));
  };

  const toggleModel = (model: string) => {
    setModelFilter((prev) => (prev === model ? '' : model));
  };

  const toggleArea = (area: string) => {
    setAreaFilter((prev) => (prev === area ? '' : area));
  };

  const applyStatusQuickFilter = (val: StatusFilterType) => {
    setStatusFilter((prev) => (prev === val ? '' : val));
    tableSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const resetFilters = () => {
    setSearch('');
    setBrandFilter('');
    setModelFilter('');
    setAreaFilter('');
    setCompanyFilter('');
    setStatusFilter('');
  };

  const handleSort = (key: SortKey) => {
    setSortState((prev) =>
      prev.key === key
        ? { key, dir: (prev.dir * -1) as 1 | -1 }
        : { key, dir: 1 }
    );
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortState.key !== key)
      return <ArrowUpDown size={12} style={{ opacity: 0.45 }} />;
    return sortState.dir === 1 ? (
      <ArrowUp size={12} />
    ) : (
      <ArrowDown size={12} />
    );
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || '');
      const parsed = parseNotebookCSV(content);
      setAllRecords(parsed.records);
      setDuplicateSerialsMap(parsed.duplicateSerialsMap);
      resetFilters();
      showToast(
        `Planilha importada: ${parsed.records.length} registros carregados.`
      );
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const handleExportCSV = () => {
    exportRecordsToCSV(filteredRecords);
    showToast(`Exportação concluída (${filteredRecords.length} registros).`);
  };

  const hasActiveFilters = Boolean(
    search ||
      brandFilter ||
      modelFilter ||
      areaFilter ||
      companyFilter ||
      statusFilter
  );

  const filteredNotebooksCount = sortedRecords.filter(
    (r) => r.hasNotebook
  ).length;

  return (
    <div className="finovate-shell">
      {/* ==================== SIDEBAR ESQUERDA ==================== */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <div className="sidebar-logo">
              <Laptop size={21} />
            </div>
            <div>
              <div className="sidebar-brand-title">NoteFlow</div>
              <div className="sidebar-brand-sub">Ativos & Patrimônio</div>
            </div>
          </div>

          <nav className="sidebar-nav" aria-label="Navegação do Dashboard">
            <button
              type="button"
              className={`nav-item ${activeNav === 'top' ? 'active' : ''}`}
              onClick={() => navigateToSection('top')}
            >
              <span className="nav-item-left">
                <LayoutDashboard size={17} />
                Dashboard
              </span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeNav === 'fluxo' ? 'active' : ''}`}
              onClick={() => navigateToSection('fluxo', 'sec-fluxo')}
            >
              <span className="nav-item-left">
                <TrendingUp size={17} />
                Fluxo & Saúde
              </span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeNav === 'marcas' ? 'active' : ''}`}
              onClick={() => navigateToSection('marcas', 'sec-marcas')}
            >
              <span className="nav-item-left">
                <PieChart size={17} />
                Marcas & Áreas
              </span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeNav === 'cargos' ? 'active' : ''}`}
              onClick={() => navigateToSection('cargos', 'sec-cargos')}
            >
              <span className="nav-item-left">
                <Layers size={17} />
                Cargos & Modelos
              </span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeNav === 'tabela' ? 'active' : ''}`}
              onClick={() => navigateToSection('tabela', 'sec-tabela')}
            >
              <span className="nav-item-left">
                <Users size={17} />
                Colaboradores
              </span>
              <span className="nav-badge">{filteredRecords.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeNav === 'auditoria' ? 'active' : ''}`}
              onClick={() => {
                setTableExpanded(false);
                navigateToSection('auditoria', 'sec-auditoria');
              }}
            >
              <span className="nav-item-left">
                <AlertTriangle size={17} />
                Pendências
              </span>
              {alertsSummary.totalIssues > 0 && (
                <span className="nav-badge warn">
                  {alertsSummary.totalIssues}
                </span>
              )}
            </button>
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-csv-card">
            <div className="csv-card-icon">
              <FileSpreadsheet size={18} />
            </div>
            <h4>Gestão de Planilha</h4>
            <p>
              Atualize o inventário importando um CSV ou exporte a visão atual.
            </p>
            <div className="csv-card-actions">
              <button
                type="button"
                className="btn-glow"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} />
                Importar CSV
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                style={{ display: 'none' }}
                onChange={handleCSVUpload}
              />
              <button
                type="button"
                className="btn-subtle-dark"
                onClick={handleExportCSV}
              >
                <Download size={14} />
                Exportar Filtrado
              </button>
            </div>
          </div>

          <div className="sidebar-foot-note">
            <ShieldCheck size={16} color="#2dd4bf" />
            <span>Inventário monitorado em tempo real</span>
          </div>
        </div>
      </aside>

      {/* ==================== ÁREA PRINCIPAL ==================== */}
      <main className="main-area">
        {/* Top Utility Bar */}
        <header className="top-utility-bar">
          <div className="global-search">
            <span className="global-search-icon">
              <Search size={16} />
            </span>
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar colaborador, cargo, modelo, marca ou nº de série..."
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: '#cbd5e1',
                  cursor: 'pointer',
                  display: 'flex',
                }}
                aria-label="Limpar busca"
              >
                <X size={15} />
              </button>
            ) : (
              <span className="kbd-shortcut">Ctrl K</span>
            )}
          </div>

          <div className="utility-right">
            <button
              type="button"
              className="notif-btn"
              title="Ver pendências de auditoria"
              onClick={() => {
                setTableExpanded(false);
                auditSectionRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }}
            >
              <Bell size={18} />
              {alertsSummary.totalIssues > 0 && (
                <span className="notif-dot">{alertsSummary.totalIssues}</span>
              )}
            </button>

            <div className="profile-pill">
              <div className="profile-avatar">EC</div>
              <div>
                <div className="profile-info-name">Ecovis TI</div>
                <div className="profile-info-role">Gestão de Ativos</div>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Greeting & Scope Bar */}
        <section className="hero-row">
          <div>
            <div className="hero-greeting">Controle Patrimonial 👋</div>
            <h1 className="hero-title">Dashboard de Notebooks</h1>
            <p className="hero-subtitle">
              Monitore, filtre e audite toda a frota de equipamentos por marca,
              modelo, área e colaborador.
            </p>
          </div>

          <div
            className="scope-pill-bar"
            role="group"
            aria-label="Escopo de colaboradores"
          >
            <button
              type="button"
              className={`scope-btn ${scope === 'all' ? 'active' : ''}`}
              onClick={() => setScope('all')}
            >
              Todos
              <span className="scope-count-tag">{scopeCounts.all}</span>
            </button>
            <button
              type="button"
              className={`scope-btn ${scope === 'active' ? 'active' : ''}`}
              onClick={() => setScope('active')}
            >
              Somente Ativos
              <span className="scope-count-tag">{scopeCounts.active}</span>
            </button>
            <button
              type="button"
              className={`scope-btn ${scope === 'in_use' ? 'active' : ''}`}
              onClick={() => setScope('in_use')}
            >
              Em Posse
              <span className="scope-count-tag">{scopeCounts.in_use}</span>
            </button>
          </div>
        </section>

        {/* Row 1: KPI Cards com Sparkline Waves */}
        <section className="kpi-grid">
          {kpiCards.map((c, idx) => {
            const isActive = brandFilter === c.filter && c.filter !== '';
            return (
              <button
                key={c.label}
                type="button"
                className={`kpi-card ${isActive ? 'active-filter' : ''}`}
                style={
                  {
                    '--accent': c.palette.solid,
                    '--accent-soft': c.palette.soft,
                    '--accent-border': c.palette.border,
                    '--accent-text': c.palette.text,
                    '--accent-glow': c.palette.glow,
                  } as React.CSSProperties
                }
                onClick={() => toggleBrand(c.filter)}
              >
                <div className="kpi-top">
                  <div className="kpi-icon-box">{c.icon}</div>
                  <div className="kpi-meta">
                    <div className="kpi-label">{c.label}</div>
                    <div className="kpi-value">{c.value}</div>
                  </div>
                </div>

                <div className="kpi-bottom">
                  <div className="kpi-share-badge">
                    <span>{c.pct}</span>
                    <span className="kpi-share-sub">{c.sub}</span>
                  </div>
                  <MiniSparkline color={c.palette.solid} idx={idx} />
                </div>
              </button>
            );
          })}
        </section>

        {/* Rows 2, 3 & 4: Gráficos & Saúde */}
        <ChartsSection
          records={filteredRecords}
          scopedRecords={scopedRecords}
          duplicateSerialCount={duplicateSerialsMap.size}
          dupRowCount={alertsSummary.dupSerialRecords.length}
          selectedBrand={brandFilter}
          selectedModel={modelFilter}
          selectedArea={areaFilter}
          statusFilter={statusFilter}
          onToggleBrand={toggleBrand}
          onToggleModel={toggleModel}
          onToggleArea={toggleArea}
          onApplyStatusFilter={applyStatusQuickFilter}
        />

        {/* Row 5: Tabela de Colaboradores + Feed de Auditoria (Estilo "Recent Invoices + Financial Activity") */}
        <div className="dash-grid">
          <section
            id="sec-tabela"
            ref={tableSectionRef}
            className={`glass-card ${tableExpanded ? 'col-12' : 'col-8'}`}
          >
            <div className="card-head">
              <div>
                <h2 className="card-title">Colaboradores, Cargos e Notebooks</h2>
                <p className="card-subtitle">
                  Clique em qualquer linha para abrir a ficha completa do
                  colaborador
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="btn-subtle-dark"
                    style={{ width: 'auto' }}
                    onClick={resetFilters}
                  >
                    <RotateCcw size={13} />
                    Limpar
                  </button>
                )}
                <button
                  type="button"
                  className="btn-subtle-dark"
                  style={{ width: 'auto' }}
                  onClick={() => setTableExpanded((prev) => !prev)}
                  title={
                    tableExpanded ? 'Restaurar visão dividida' : 'Expandir tabela'
                  }
                >
                  {tableExpanded ? (
                    <>
                      <Minimize2 size={13} /> Dividir
                    </>
                  ) : (
                    <>
                      <Maximize2 size={13} /> Expandir
                    </>
                  )}
                </button>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="active-chips-row">
                {brandFilter && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => setBrandFilter('')}
                  >
                    Marca: {brandFilter} <X size={13} />
                  </button>
                )}
                {modelFilter && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => setModelFilter('')}
                  >
                    Modelo: {modelFilter} <X size={13} />
                  </button>
                )}
                {areaFilter && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => setAreaFilter('')}
                  >
                    Área: {areaFilter} <X size={13} />
                  </button>
                )}
                {companyFilter && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => setCompanyFilter('')}
                  >
                    Contratante: {companyFilter} <X size={13} />
                  </button>
                )}
                {statusFilter && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => setStatusFilter('')}
                  >
                    Status: {statusFilter} <X size={13} />
                  </button>
                )}
                {search && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => setSearch('')}
                  >
                    Busca: &ldquo;{search}&rdquo; <X size={13} />
                  </button>
                )}
              </div>
            )}

            <div className="filters-bar">
              <select
                className="filter-select"
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
              >
                <option value="">Todas as Marcas</option>
                <option value="Dell">Dell</option>
                <option value="Lenovo">Lenovo</option>
                <option value="HP">HP</option>
                <option value="Note do Cliente">Note do Cliente</option>
                <option value="Sem Notebook">Sem Notebook</option>
              </select>

              <select
                className="filter-select"
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
              >
                <option value="">Todas as Áreas</option>
                {areas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>

              <select
                className="filter-select"
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
              >
                <option value="">Todas as Contratantes</option>
                {companies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as StatusFilterType)
                }
              >
                <option value="">Todos os Status</option>
                <option value="ativo">Colaborador Ativo</option>
                <option value="desligado">Colaborador Desligado</option>
                <option value="devolvido">Notebook Devolvido</option>
                <option value="pendencia_serie">Sem Nº de Série</option>
                <option value="serie_duplicada">Nº de Série Repetido</option>
                <option value="desligado_sem_dev">
                  Desligado sem Devolução
                </option>
              </select>
            </div>

            <div className="table-meta">
              <span>
                Exibindo <strong style={{ color: '#fff' }}>{sortedRecords.length}</strong>{' '}
                colaborador(es) •{' '}
                <strong style={{ color: '#2dd4bf' }}>{filteredNotebooksCount}</strong>{' '}
                notebook(s)
              </span>
              <span>Clique nos títulos das colunas para ordenar</span>
            </div>

            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    {(
                      [
                        ['nome', 'Colaborador'],
                        ['cargo', 'Cargo'],
                        ['area', 'Área / Empresa'],
                        ['marca', 'Marca'],
                        ['modelo', 'Modelo'],
                        ['serie', 'Nº de Série'],
                        ['entrega', 'Entrega / Dev.'],
                      ] as [SortKey, string][]
                    ).map(([key, label]) => (
                      <th
                        key={key}
                        className={sortState.key === key ? 'sorted' : ''}
                        onClick={() => handleSort(key)}
                      >
                        <span className="th-inner">
                          {label} {renderSortIcon(key)}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="empty-state">
                        Nenhum registro encontrado com os filtros aplicados.
                      </td>
                    </tr>
                  ) : (
                    sortedRecords.map((r) => {
                      const isDup = Boolean(
                        r.serie &&
                          duplicateSerialsMap.has(r.serie.toUpperCase().trim())
                      );
                      const brandPalette =
                        BRAND_PALETTE[r.marca as BrandType] ||
                        BRAND_PALETTE['Sem Notebook'];

                      return (
                        <tr key={r.id} onClick={() => setSelectedRecord(r)}>
                          <td>
                            <div className="collab-cell">
                              <div
                                className="collab-avatar"
                                style={{
                                  background: brandPalette.soft,
                                  color: brandPalette.text,
                                  border: `1px solid ${brandPalette.border}`,
                                }}
                              >
                                {getInitials(r.nome)}
                              </div>
                              <div>
                                <div className="collab-name">{r.nome}</div>
                                <div className="collab-sub">
                                  {r.isExCollab ? (
                                    <span className="badge badge-desligado">
                                      <span className="badge-dot" />
                                      Desligado
                                    </span>
                                  ) : (
                                    <span className="badge badge-ativo">
                                      <span className="badge-dot" />
                                      Ativo
                                    </span>
                                  )}
                                  {r.isDevolvido && (
                                    <span className="badge badge-devolvido">
                                      Devolvido
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div style={{ color: '#e2e8f0', fontWeight: 600 }}>
                              {r.cargo}
                            </div>
                            <div className="collab-sub">{r.roleGroup}</div>
                          </td>

                          <td>
                            <div>
                              <strong style={{ color: '#f8fafc' }}>
                                {r.area}
                              </strong>
                            </div>
                            <div className="collab-sub">
                              {r.contratante}
                              {r.esc ? ` • ${r.esc}` : ''}
                            </div>
                          </td>

                          <td>
                            <span
                              className={`badge ${getBrandBadgeClass(r.marca)}`}
                            >
                              <span className="badge-dot" />
                              {r.marca}
                            </span>
                          </td>

                          <td>
                            {r.hasNotebook ? (
                              <span style={{ color: '#e2e8f0', fontWeight: 500 }}>
                                {r.modelo}
                              </span>
                            ) : (
                              <span style={{ color: '#64748b' }}>—</span>
                            )}
                          </td>

                          <td>
                            {r.serie ? (
                              <span
                                className={`serial-code ${
                                  isDup ? 'serial-dup' : ''
                                }`}
                                title={
                                  isDup
                                    ? 'Número de série repetido em outra linha'
                                    : ''
                                }
                              >
                                {r.serie}
                                {isDup && <AlertTriangle size={12} />}
                              </span>
                            ) : r.hasNotebook &&
                              r.marca !== 'Note do Cliente' ? (
                              <span className="badge badge-warn">Sem série</span>
                            ) : (
                              <span style={{ color: '#64748b' }}>—</span>
                            )}
                          </td>

                          <td>
                            {r.entrega || r.devolucao ? (
                              <div>
                                <div>
                                  Ent.:{' '}
                                  <strong style={{ color: '#f8fafc' }}>
                                    {formatDate(r.entrega)}
                                  </strong>
                                </div>
                                {r.devolucao && (
                                  <div className="collab-sub">
                                    Dev.: {formatDate(r.devolucao)}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span style={{ color: '#64748b' }}>—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Painel Lateral Direito de Auditoria & Alertas (Estilo "Financial Activity") */}
          {!tableExpanded && (
            <section
              id="sec-auditoria"
              ref={auditSectionRef}
              className="glass-card col-4"
            >
              <div className="card-head">
                <div>
                  <h2 className="card-title">Pendências & Séries</h2>
                  <p className="card-subtitle">
                    Clique em qualquer alerta para filtrar a tabela
                  </p>
                </div>
                <span className="card-tag-pill">
                  {alertsSummary.totalIssues} alertas
                </span>
              </div>

              <div className="activity-feed">
                {/* Atalho: Desligados sem devolução */}
                {alertsSummary.exNoReturn.map((r) => (
                  <div
                    key={`ex-${r.id}`}
                    className="activity-item"
                    onClick={() => setSelectedRecord(r)}
                  >
                    <div className="activity-left">
                      <div
                        className="activity-icon"
                        style={{
                          background: 'rgba(248, 113, 113, 0.16)',
                          border: '1px solid rgba(248, 113, 113, 0.38)',
                          color: '#fca5a5',
                        }}
                      >
                        <LogOut size={16} />
                      </div>
                      <div>
                        <div className="activity-title">{r.nome}</div>
                        <div className="activity-desc">
                          Desligado em {formatDate(r.desligamento)} • {r.modelo}{' '}
                          s/ devolução
                        </div>
                      </div>
                    </div>
                    <span className="activity-tag" style={{ color: '#f87171' }}>
                      Pendente
                    </span>
                  </div>
                ))}

                {/* Séries repetidas */}
                {[...duplicateSerialsMap.entries()].map(([serial, list]) => (
                  <div
                    key={`dup-${serial}`}
                    className="activity-item"
                    onClick={() => {
                      setSearch(serial);
                      tableSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }}
                  >
                    <div className="activity-left">
                      <div
                        className="activity-icon"
                        style={{
                          background: 'rgba(250, 204, 21, 0.16)',
                          border: '1px solid rgba(250, 204, 21, 0.4)',
                          color: '#fef08a',
                        }}
                      >
                        <Repeat size={16} />
                      </div>
                      <div>
                        <div className="activity-title">Série {serial}</div>
                        <div className="activity-desc">
                          {list.map((item) => item.nome.split(' ')[0]).join(', ')}{' '}
                          • {list[0]?.modelo}
                        </div>
                      </div>
                    </div>
                    <span className="activity-tag" style={{ color: '#facc15' }}>
                      {list.length}x
                    </span>
                  </div>
                ))}

                {/* Notebooks sem número de série */}
                {alertsSummary.missingSerial.map((r) => (
                  <div
                    key={`noserial-${r.id}`}
                    className="activity-item"
                    onClick={() => setSelectedRecord(r)}
                  >
                    <div className="activity-left">
                      <div
                        className="activity-icon"
                        style={{
                          background: 'rgba(251, 146, 60, 0.16)',
                          border: '1px solid rgba(251, 146, 60, 0.4)',
                          color: '#fdba74',
                        }}
                      >
                        <Tag size={16} />
                      </div>
                      <div>
                        <div className="activity-title">{r.nome}</div>
                        <div className="activity-desc">
                          {r.modelo} • Patrimônio não preenchido
                        </div>
                      </div>
                    </div>
                    <span className="activity-tag" style={{ color: '#fb923c' }}>
                      S/ Série
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Modal de Detalhes */}
      <DetailModal
        record={selectedRecord}
        duplicateSerialsMap={duplicateSerialsMap}
        onClose={() => setSelectedRecord(null)}
      />

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="toast-banner" role="status">
          <CheckCircle2 size={17} color="#2dd4bf" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
