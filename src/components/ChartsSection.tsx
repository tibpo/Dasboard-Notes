'use client';

import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
  Tooltip,
  Legend,
  ChartOptions,
  ScriptableContext,
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { Award } from 'lucide-react';
import { BrandType, NotebookRecord, StatusFilterType } from '@/lib/types';
import { BRAND_PALETTE, MODEL_DISTINCT_COLORS } from '@/lib/colors';

ChartJS.register(
  ArcElement,
  BarElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
  Tooltip,
  Legend
);

interface ChartsSectionProps {
  records: NotebookRecord[];
  scopedRecords: NotebookRecord[];
  duplicateSerialCount: number;
  dupRowCount: number;
  selectedBrand: string;
  selectedModel: string;
  selectedArea: string;
  statusFilter: StatusFilterType;
  onToggleBrand: (brand: string) => void;
  onToggleModel: (model: string) => void;
  onToggleArea: (area: string) => void;
  onApplyStatusFilter: (status: StatusFilterType) => void;
}

const BRAND_ORDER: BrandType[] = [
  'Dell',
  'Lenovo',
  'HP',
  'Note do Cliente',
  'Outros',
];

const MONTH_NAMES: Record<string, string> = {
  '01': 'Jan',
  '02': 'Fev',
  '03': 'Mar',
  '04': 'Abr',
  '05': 'Mai',
  '06': 'Jun',
  '07': 'Jul',
  '08': 'Ago',
  '09': 'Set',
  '10': 'Out',
  '11': 'Nov',
  '12': 'Dez',
};

export default function ChartsSection({
  records,
  scopedRecords,
  duplicateSerialCount,
  dupRowCount,
  selectedBrand,
  selectedModel,
  selectedArea,
  statusFilter,
  onToggleBrand,
  onToggleModel,
  onToggleArea,
  onApplyStatusFilter,
}: ChartsSectionProps) {
  const notebooks = useMemo(
    () => records.filter((r) => r.hasNotebook),
    [records]
  );

  // =========================================================================
  // 1. FLUXO MENSAL DE ENTREGAS & DEVOLUÇÕES (Estilo "Cash Flow" Finovate)
  // =========================================================================
  const monthlyFlow = useMemo(() => {
    const monthSet = new Set<string>();
    const deliveries = new Map<string, number>();
    const returns = new Map<string, number>();

    for (const r of records) {
      if (r.entrega && r.entrega.length >= 7) {
        const ym = r.entrega.slice(0, 7);
        monthSet.add(ym);
        deliveries.set(ym, (deliveries.get(ym) || 0) + 1);
      }
      if (r.devolucao && r.devolucao.length >= 7) {
        const ym = r.devolucao.slice(0, 7);
        monthSet.add(ym);
        returns.set(ym, (returns.get(ym) || 0) + 1);
      }
    }

    const sortedMonths = [...monthSet].sort();
    const labels = sortedMonths.map((ym) => {
      const [year, m] = ym.split('-');
      return `${MONTH_NAMES[m] || m}/${year.slice(2)}`;
    });

    return {
      labels,
      entregas: sortedMonths.map((ym) => deliveries.get(ym) || 0),
      devolucoes: sortedMonths.map((ym) => returns.get(ym) || 0),
    };
  }, [records]);

  const flowChartData = {
    labels: monthlyFlow.labels,
    datasets: [
      {
        label: 'Entregas',
        data: monthlyFlow.entregas,
        borderColor: '#2dd4bf',
        borderWidth: 2.5,
        pointBackgroundColor: '#2dd4bf',
        pointBorderColor: '#071022',
        pointBorderWidth: 2,
        pointRadius: 3.5,
        pointHoverRadius: 6,
        tension: 0.42,
        fill: true,
        backgroundColor: (ctx: ScriptableContext<'line'>) => {
          const chart = ctx.chart;
          const { ctx: canvasCtx, chartArea } = chart;
          if (!chartArea) return 'rgba(45, 212, 191, 0.18)';
          const grad = canvasCtx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom
          );
          grad.addColorStop(0, 'rgba(45, 212, 191, 0.34)');
          grad.addColorStop(1, 'rgba(45, 212, 191, 0.01)');
          return grad;
        },
      },
      {
        label: 'Devoluções',
        data: monthlyFlow.devolucoes,
        borderColor: '#f472b6',
        borderWidth: 2.5,
        pointBackgroundColor: '#f472b6',
        pointBorderColor: '#071022',
        pointBorderWidth: 2,
        pointRadius: 3.5,
        pointHoverRadius: 6,
        tension: 0.42,
        fill: true,
        backgroundColor: (ctx: ScriptableContext<'line'>) => {
          const chart = ctx.chart;
          const { ctx: canvasCtx, chartArea } = chart;
          if (!chartArea) return 'rgba(244, 114, 182, 0.14)';
          const grad = canvasCtx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom
          );
          grad.addColorStop(0, 'rgba(244, 114, 182, 0.28)');
          grad.addColorStop(1, 'rgba(244, 114, 182, 0.01)');
          return grad;
        },
      },
    ],
  };

  const flowChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: '#e2e8f0',
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 16,
          font: { size: 12, weight: 600 },
        },
      },
      tooltip: {
        backgroundColor: '#0f1d3a',
        borderColor: 'rgba(56, 189, 248, 0.38)',
        borderWidth: 1,
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        padding: 12,
        cornerRadius: 10,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(148, 163, 184, 0.08)' },
        ticks: { color: '#cbd5e1', font: { size: 11, weight: 600 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(148, 163, 184, 0.08)' },
        ticks: { precision: 0, color: '#94a3b8', font: { size: 11 } },
      },
    },
  };

  // =========================================================================
  // 2. SAÚDE DO INVENTÁRIO (Estilo "Profit & Loss" Finovate)
  // =========================================================================
  const healthMetrics = useMemo(() => {
    const total = scopedRecords.length || 1;
    const totalNotes = scopedRecords.filter((r) => r.hasNotebook).length || 1;

    const ativos = scopedRecords.filter((r) => !r.isExCollab).length;
    const devolvidos = scopedRecords.filter((r) => r.isDevolvido).length;
    const semSerie = scopedRecords.filter(
      (r) => r.hasNotebook && r.marca !== 'Note do Cliente' && !r.serie
    ).length;
    const desligadoSemDev = scopedRecords.filter(
      (r) => r.isExCollab && r.hasNotebook && !r.isDevolvido
    ).length;
    const emPosse = scopedRecords.filter(
      (r) => r.hasNotebook && !r.isDevolvido
    ).length;

    return {
      ativos,
      ativosPct: ((ativos / total) * 100).toFixed(1),
      devolvidos,
      devolvidosPct: ((devolvidos / totalNotes) * 100).toFixed(1),
      semSerie,
      semSeriePct: ((semSerie / totalNotes) * 100).toFixed(1),
      desligadoSemDev,
      emPosse,
      emPossePct: ((emPosse / totalNotes) * 100).toFixed(1),
    };
  }, [scopedRecords]);

  // =========================================================================
  // 3. MARCAS (Estilo "Expense Breakdown": Rosca + Lista Lateral)
  // =========================================================================
  const activeBrands = useMemo(
    () =>
      BRAND_ORDER.map((b) => ({
        brand: b,
        count: notebooks.filter((r) => r.marca === b).length,
        palette: BRAND_PALETTE[b],
      })).filter((item) => item.count > 0),
    [notebooks]
  );

  const brandChartData = {
    labels: activeBrands.map((i) => i.brand),
    datasets: [
      {
        data: activeBrands.map((i) => i.count),
        backgroundColor: activeBrands.map((i) => i.palette.solid),
        hoverBackgroundColor: activeBrands.map((i) => i.palette.hover),
        borderColor: '#0b162d',
        borderWidth: 3,
        hoverOffset: 7,
      },
    ],
  };

  const brandChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    onClick: (_, elements) => {
      if (elements.length > 0) {
        const clicked = activeBrands[elements[0].index]?.brand;
        if (clicked) onToggleBrand(clicked);
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f1d3a',
        borderColor: 'rgba(56, 189, 248, 0.35)',
        borderWidth: 1,
        titleColor: '#ffffff',
        bodyColor: '#e2e8f0',
        padding: 11,
        cornerRadius: 10,
        callbacks: {
          label: (ctx) => {
            const total = notebooks.length;
            const val = Number(ctx.raw || 0);
            const pct = total ? ((val / total) * 100).toFixed(1) : '0';
            return ` ${ctx.label}: ${val} notebooks (${pct}%)`;
          },
        },
      },
    },
  };

  // =========================================================================
  // 4. ÁREAS / DEPARTAMENTOS (Estilo "Revenue vs Expense")
  // =========================================================================
  const { areasSorted, areaDatasets } = useMemo(() => {
    const areaTotals = new Map<string, number>();
    for (const r of notebooks) {
      areaTotals.set(r.area, (areaTotals.get(r.area) || 0) + 1);
    }
    const sorted = [...areaTotals.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([area]) => area);

    const datasets = BRAND_ORDER.map((brand) => ({
      label: brand,
      data: sorted.map(
        (area) =>
          notebooks.filter((r) => r.area === area && r.marca === brand).length
      ),
      backgroundColor: BRAND_PALETTE[brand].solid,
      borderRadius: 5,
    })).filter((ds) => ds.data.some((v) => v > 0));

    return { areasSorted: sorted, areaDatasets: datasets };
  }, [notebooks]);

  const areaChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (_, elements) => {
      if (elements.length > 0) {
        const clickedArea = areasSorted[elements[0].index];
        if (clickedArea) onToggleArea(clickedArea);
      }
    },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: '#e2e8f0',
          padding: 12,
          usePointStyle: true,
          pointStyle: 'circle',
          font: { size: 11, weight: 600 },
        },
      },
      tooltip: {
        backgroundColor: '#0f1d3a',
        borderColor: 'rgba(56, 189, 248, 0.35)',
        borderWidth: 1,
        titleColor: '#ffffff',
        bodyColor: '#e2e8f0',
        padding: 11,
        cornerRadius: 10,
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        ticks: {
          font: { size: 11, weight: 600 },
          color: (ctx) =>
            selectedArea && areasSorted[ctx.index] === selectedArea
              ? '#2dd4bf'
              : '#cbd5e1',
        },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        ticks: { precision: 0, font: { size: 11 }, color: '#94a3b8' },
        grid: { color: 'rgba(148, 163, 184, 0.08)' },
      },
    },
  };

  // =========================================================================
  // 5. CATEGORIA DE CARGO (Estilo "Portfolio Performance")
  // =========================================================================
  const { rolesSorted, roleDatasets, topRoleName, topRoleCount } =
    useMemo(() => {
      const roleTotals = new Map<string, number>();
      for (const r of notebooks) {
        roleTotals.set(r.roleGroup, (roleTotals.get(r.roleGroup) || 0) + 1);
      }
      const entries = [...roleTotals.entries()].sort((a, b) => b[1] - a[1]);
      const sorted = entries.map(([role]) => role);

      const datasets = BRAND_ORDER.map((brand) => ({
        label: brand,
        data: sorted.map(
          (role) =>
            notebooks.filter((r) => r.roleGroup === role && r.marca === brand)
              .length
        ),
        backgroundColor: BRAND_PALETTE[brand].solid,
        borderRadius: 5,
      })).filter((ds) => ds.data.some((v) => v > 0));

      return {
        rolesSorted: sorted,
        roleDatasets: datasets,
        topRoleName: entries[0]?.[0] || '—',
        topRoleCount: entries[0]?.[1] || 0,
      };
    }, [notebooks]);

  const roleChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: '#e2e8f0',
          padding: 12,
          usePointStyle: true,
          pointStyle: 'circle',
          font: { size: 11, weight: 600 },
        },
      },
      tooltip: {
        backgroundColor: '#0f1d3a',
        borderColor: 'rgba(56, 189, 248, 0.35)',
        borderWidth: 1,
        titleColor: '#ffffff',
        bodyColor: '#e2e8f0',
        padding: 11,
        cornerRadius: 10,
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        ticks: { font: { size: 11, weight: 600 }, color: '#cbd5e1' },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        ticks: { precision: 0, font: { size: 11 }, color: '#94a3b8' },
        grid: { color: 'rgba(148, 163, 184, 0.08)' },
      },
    },
  };

  // =========================================================================
  // 6. MODELOS (Estilo "Budget Allocation" com cada barra em cor única)
  // =========================================================================
  const modelEntries = useMemo(() => {
    const modelMap = new Map<string, { count: number; brand: BrandType }>();
    for (const r of notebooks) {
      const existing = modelMap.get(r.modelo);
      if (!existing) {
        modelMap.set(r.modelo, { count: 1, brand: r.marca });
      } else {
        existing.count++;
      }
    }
    return [...modelMap.entries()].sort((a, b) => b[1].count - a[1].count);
  }, [notebooks]);

  const maxModelCount = modelEntries[0]?.[1].count || 1;

  return (
    <div className="dash-grid">
      {/* LINHA 1: Fluxo de Entregas (8 cols) + Saúde do Inventário (4 cols) */}
      <section id="sec-fluxo" className="glass-card col-8">
        <div className="card-head">
          <div>
            <h2 className="card-title">Fluxo de Entregas & Devoluções</h2>
            <p className="card-subtitle">
              Evolução mensal de movimentações registradas na planilha
            </p>
          </div>
          <span className="card-tag-pill">Histórico Mensal</span>
        </div>
        <div className="chart-box">
          <Line data={flowChartData} options={flowChartOptions} />
        </div>
      </section>

      <section className="glass-card col-4">
        <div className="card-head">
          <div>
            <h2 className="card-title">Saúde & Controle</h2>
            <p className="card-subtitle">Clique em um indicador para filtrar</p>
          </div>
          <span className="card-tag-pill">Auditoria</span>
        </div>

        <div className="health-list">
          <button
            type="button"
            className={`health-row ${statusFilter === 'ativo' ? 'active' : ''}`}
            onClick={() => onApplyStatusFilter('ativo')}
          >
            <span>Colaboradores Ativos</span>
            <span className="health-row-right">
              <span className="health-val">{healthMetrics.ativos}</span>
              <span className="health-pct" style={{ color: '#34d399' }}>
                ↑ {healthMetrics.ativosPct}%
              </span>
            </span>
          </button>

          <button
            type="button"
            className={`health-row ${
              statusFilter === 'devolvido' ? 'active' : ''
            }`}
            onClick={() => onApplyStatusFilter('devolvido')}
          >
            <span>Notebooks Devolvidos</span>
            <span className="health-row-right">
              <span className="health-val">{healthMetrics.devolvidos}</span>
              <span className="health-pct" style={{ color: '#fcd34d' }}>
                {healthMetrics.devolvidosPct}%
              </span>
            </span>
          </button>

          <button
            type="button"
            className={`health-row ${
              statusFilter === 'serie_duplicada' ? 'active' : ''
            }`}
            onClick={() => onApplyStatusFilter('serie_duplicada')}
          >
            <span>Séries Repetidas ({duplicateSerialCount})</span>
            <span className="health-row-right">
              <span className="health-val">{dupRowCount}</span>
              <span className="health-pct" style={{ color: '#facc15' }}>
                ⚠ revisar
              </span>
            </span>
          </button>

          <button
            type="button"
            className={`health-row ${
              statusFilter === 'pendencia_serie' ? 'active' : ''
            }`}
            onClick={() => onApplyStatusFilter('pendencia_serie')}
          >
            <span>Notebooks sem Nº Série</span>
            <span className="health-row-right">
              <span className="health-val">{healthMetrics.semSerie}</span>
              <span className="health-pct" style={{ color: '#fb923c' }}>
                {healthMetrics.semSeriePct}%
              </span>
            </span>
          </button>

          <button
            type="button"
            className={`health-row ${
              statusFilter === 'desligado_sem_dev' ? 'active' : ''
            }`}
            onClick={() => onApplyStatusFilter('desligado_sem_dev')}
          >
            <span>Desligados s/ Devolução</span>
            <span className="health-row-right">
              <span className="health-val">
                {healthMetrics.desligadoSemDev}
              </span>
              <span className="health-pct" style={{ color: '#f87171' }}>
                pendente
              </span>
            </span>
          </button>

          <div className="health-highlight-box">
            <span className="health-highlight-lbl">Em Posse Ativa</span>
            <span className="health-highlight-val">
              {healthMetrics.emPosse}
              <span style={{ fontSize: '0.78rem', color: '#5eead4' }}>
                ({healthMetrics.emPossePct}%)
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* LINHA 2: Marcas (5 cols) + Área / Departamento (7 cols) */}
      <section id="sec-marcas" className="glass-card col-5">
        <div className="card-head">
          <div>
            <h2 className="card-title">Notebooks por Marca</h2>
            <p className="card-subtitle">
              Clique na rosca ou na lista para filtrar
            </p>
          </div>
          <span className="card-tag-pill">{notebooks.length} ativos</span>
        </div>

        <div className="brand-breakdown-layout">
          <div className="doughnut-box">
            <Doughnut data={brandChartData} options={brandChartOptions} />
            <div className="doughnut-center">
              <span className="doughnut-center-val">{notebooks.length}</span>
              <span className="doughnut-center-lbl">Notebooks</span>
            </div>
          </div>

          <div className="brand-side-list">
            {activeBrands.map(({ brand, count, palette }) => {
              const pct = notebooks.length
                ? ((count / notebooks.length) * 100).toFixed(0)
                : '0';
              const isSelected = selectedBrand === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  className={`brand-side-row ${isSelected ? 'active' : ''}`}
                  style={
                    {
                      '--row-color': palette.solid,
                      '--row-soft': palette.soft,
                    } as React.CSSProperties
                  }
                  onClick={() => onToggleBrand(brand)}
                >
                  <span className="brand-side-left">
                    <span
                      className="brand-dot"
                      style={{
                        background: palette.solid,
                        color: palette.solid,
                      }}
                    />
                    {brand}
                  </span>
                  <span className="brand-side-right">
                    <span>{count}</span>
                    <span className="brand-side-pct">{pct}%</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="glass-card col-7">
        <div className="card-head">
          <div>
            <h2 className="card-title">Notebooks por Área / Departamento</h2>
            <p className="card-subtitle">
              Distribuição das marcas em cada setor • Clique para filtrar
            </p>
          </div>
          <span className="card-tag-pill">{areasSorted.length} áreas</span>
        </div>
        <div className="chart-box">
          <Bar
            data={{ labels: areasSorted, datasets: areaDatasets }}
            options={areaChartOptions}
          />
        </div>
      </section>

      {/* LINHA 3: Categoria de Cargo (7 cols) + Alocação por Modelo (5 cols) */}
      <section id="sec-cargos" className="glass-card col-7">
        <div className="card-head">
          <div>
            <h2 className="card-title">Alocação por Categoria de Cargo</h2>
            <p className="card-subtitle">
              Equipamentos distribuídos por nível de função e senioridade
            </p>
          </div>
          <span className="card-tag-pill">Senioridade</span>
        </div>

        <div className="portfolio-layout">
          <div className="portfolio-stat-box">
            <div>
              <div className="portfolio-stat-icon">
                <Award size={18} />
              </div>
              <div className="portfolio-stat-big">{topRoleCount} un.</div>
              <div className="portfolio-stat-tag">Maior grupo: {topRoleName}</div>
            </div>
            <div className="portfolio-stat-foot">
              Representa{' '}
              <strong>
                {notebooks.length
                  ? ((topRoleCount / notebooks.length) * 100).toFixed(1)
                  : '0'}
                %
              </strong>{' '}
              dos notebooks listados no filtro atual.
            </div>
          </div>

          <div className="chart-box tall">
            <Bar
              data={{ labels: rolesSorted, datasets: roleDatasets }}
              options={roleChartOptions}
            />
          </div>
        </div>
      </section>

      <section className="glass-card col-5">
        <div className="card-head">
          <div>
            <h2 className="card-title">Quantidade por Modelo</h2>
            <p className="card-subtitle">
              Cada modelo tem cor luminosa única • Clique para filtrar
            </p>
          </div>
          <span className="card-tag-pill">{modelEntries.length} modelos</span>
        </div>

        <div className="model-alloc-list">
          {modelEntries.map(([model, info], idx) => {
            const color =
              MODEL_DISTINCT_COLORS[idx % MODEL_DISTINCT_COLORS.length];
            const widthPct = Math.max(
              6,
              Math.round((info.count / maxModelCount) * 100)
            );
            const sharePct = notebooks.length
              ? ((info.count / notebooks.length) * 100).toFixed(0)
              : '0';
            const isSelected = selectedModel === model;

            return (
              <button
                key={model}
                type="button"
                className={`model-alloc-row ${isSelected ? 'active' : ''}`}
                onClick={() => onToggleModel(model)}
                title={`${model} (${info.brand}): ${info.count} unidades`}
              >
                <span className="model-alloc-name">{model}</span>
                <span className="model-alloc-track">
                  <span
                    className="model-alloc-fill"
                    style={{
                      width: `${widthPct}%`,
                      background: color,
                      boxShadow: `0 0 10px ${color}66`,
                    }}
                  />
                </span>
                <span className="model-alloc-val">
                  {info.count}{' '}
                  <span style={{ color: '#8ea0b8', fontWeight: 500 }}>
                    ({sharePct}%)
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
