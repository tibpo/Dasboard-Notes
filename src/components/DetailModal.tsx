'use client';

import React, { useEffect, useState } from 'react';
import { X, Copy, Check, AlertTriangle } from 'lucide-react';
import { BrandType, NotebookRecord } from '@/lib/types';
import { BRAND_PALETTE } from '@/lib/colors';
import { formatDate, getInitials } from '@/lib/csvParser';

interface DetailModalProps {
  record: NotebookRecord | null;
  duplicateSerialsMap: Map<string, NotebookRecord[]>;
  onClose: () => void;
}

export function getBrandBadgeClass(marca: BrandType): string {
  if (marca === 'Dell') return 'badge-dell';
  if (marca === 'Lenovo') return 'badge-lenovo';
  if (marca === 'HP') return 'badge-hp';
  if (marca === 'Note do Cliente') return 'badge-cliente';
  if (marca === 'Outros') return 'badge-outros';
  return 'badge-sem';
}

export default function DetailModal({
  record,
  duplicateSerialsMap,
  onClose,
}: DetailModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (record) {
      document.addEventListener('keydown', handleKey);
    }
    return () => document.removeEventListener('keydown', handleKey);
  }, [record, onClose]);

  if (!record) return null;

  const serialKey = record.serie.toUpperCase().trim();
  const isDup = Boolean(record.serie && duplicateSerialsMap.has(serialKey));
  const dupOthers = isDup
    ? (duplicateSerialsMap.get(serialKey) || []).filter(
        (x) => x.id !== record.id
      )
    : [];

  const palette = BRAND_PALETTE[record.marca] || BRAND_PALETTE['Sem Notebook'];

  const handleCopySerial = () => {
    if (!record.serie) return;
    navigator.clipboard.writeText(record.serie);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
      >
        <div className="modal-header">
          <div className="modal-header-left">
            <div
              className="collab-avatar"
              style={{
                background: palette.soft,
                color: palette.text,
                border: `1px solid ${palette.border}`,
              }}
            >
              {getInitials(record.nome)}
            </div>
            <div>
              <h3 id="modalTitle">{record.nome}</h3>
              <span style={{ fontSize: '0.78rem', color: '#8ea0b8' }}>
                {record.cargo} • {record.roleGroup}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Cargo</div>
              <div className="detail-val">{record.cargo}</div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Status</div>
              <div className="detail-val">
                {record.isExCollab ? (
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
                {record.isDevolvido && (
                  <span className="badge badge-devolvido">
                    Equipamento Devolvido
                  </span>
                )}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Área / Unidade</div>
              <div className="detail-val">
                {record.area}
                {record.un ? ` (${record.un})` : ''}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Contratante / Escritório</div>
              <div className="detail-val">
                {record.contratante}
                {record.esc ? ` • ${record.esc}` : ''}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Admissão</div>
              <div className="detail-val">{formatDate(record.admissao)}</div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Desligamento</div>
              <div className="detail-val">
                {formatDate(record.desligamento)}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Marca</div>
              <div className="detail-val">
                <span className={`badge ${getBrandBadgeClass(record.marca)}`}>
                  <span className="badge-dot" />
                  {record.marca}
                </span>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Modelo Padronizado</div>
              <div className="detail-val">
                {record.hasNotebook ? record.modelo : 'Sem notebook cadastrado'}
              </div>
            </div>

            <div className="detail-item full">
              <div className="detail-label">Modelo Original (Planilha)</div>
              <div className="detail-val" style={{ fontSize: '0.84rem' }}>
                {record.modeloRaw || 'Sem notebook cadastrado'}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Nº de Série / Patrimônio</div>
              <div className="detail-val">
                {record.serie ? (
                  <>
                    <span
                      className={`serial-code ${isDup ? 'serial-dup' : ''}`}
                    >
                      {record.serie}
                    </span>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={handleCopySerial}
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? 'Copiado' : 'Copiar'}
                    </button>
                  </>
                ) : (
                  <span style={{ color: '#8ea0b8' }}>Não informado</span>
                )}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Entrega / Devolução</div>
              <div className="detail-val" style={{ fontSize: '0.84rem' }}>
                Ent.: {formatDate(record.entrega)} &nbsp;|&nbsp; Dev.:{' '}
                {formatDate(record.devolucao)}
              </div>
            </div>

            {isDup && (
              <div
                className="detail-item full"
                style={{
                  background: 'rgba(250, 204, 21, 0.12)',
                  borderColor: 'rgba(250, 204, 21, 0.42)',
                }}
              >
                <div
                  className="detail-label"
                  style={{
                    color: '#fef08a',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <AlertTriangle size={14} /> Alerta de Patrimônio Repetido
                </div>
                <div
                  className="detail-val"
                  style={{
                    fontSize: '0.83rem',
                    fontWeight: 500,
                    color: '#fef9c3',
                    display: 'block',
                  }}
                >
                  O nº de série <strong>{record.serie}</strong> também aparece
                  em:{' '}
                  {dupOthers.map((o, i) => (
                    <span key={o.id}>
                      {i > 0 ? ', ' : ''}
                      <strong>{o.nome}</strong> ({o.modelo})
                    </span>
                  ))}
                  .
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
