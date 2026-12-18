import React from 'react';
import type { OrgStore } from '../store/useOrgStore';
import { t, tl } from '../i18n';

interface KpiBarProps {
  store: OrgStore;
  compareBaseline: boolean;
  onJumpSection: (rightTab: 'stats' | 'diag' | 'diff', focusNodeId?: string) => void;
  onOpenPool: () => void;
}

export const KpiBar: React.FC<KpiBarProps> = ({
  store,
  compareBaseline,
  onJumpSection,
  onOpenPool,
}) => {
  const { locale, stats, baseStats, template } = store;

  const delta = (cur: number, base: number, invert = false, decimals = 0) => {
    if (!compareBaseline) return null;
    const d = cur - base;
    if (Math.abs(d) < (decimals ? 0.05 : 1)) return null;
    const good = invert ? d < 0 : d > 0;
    return (
      <span className={`os-delta ${good ? 'good' : 'bad'}`}>
        {d > 0 ? '+' : ''}
        {decimals ? d.toFixed(decimals) : d}
      </span>
    );
  };

  const budgetDiff = stats.budgetActual - stats.budgetPlanned;
  const ratioRule = template.rules.ratioCheck;

  return (
    <div className="os-kpibar">
      <button
        type="button"
        className="os-kpi"
        title={t(locale, 'kpi.totalHeadcountDesc')}
        onClick={() => onJumpSection('stats')}
      >
        <span className="os-kpi-label">{t(locale, 'kpi.totalHeadcount')}</span>
        <span className="os-kpi-val">
          <strong>{stats.totalHeadcount}</strong>
          {delta(stats.totalHeadcount, baseStats.totalHeadcount)}
        </span>
        <span className="os-kpi-sub">
          {template.categories
            .slice(0, 2)
            .map((c) => `${tl(locale, c.label)} ${stats.byCategory[c.id] || 0}`)
            .join(' · ')}
        </span>
      </button>

      {stats.budgetPlanned > 0 && (
        <button
          type="button"
          className={`os-kpi ${budgetDiff > 0 ? 'warn' : ''}`}
          title={t(locale, 'kpi.budgetDesc')}
          onClick={() => onJumpSection('stats')}
        >
          <span className="os-kpi-label">{tl(locale, template.rules.budgetLabel)}</span>
          <span className="os-kpi-val">
            <strong>{stats.budgetActual}</strong>
            <small>/ {stats.budgetPlanned}</small>
            {budgetDiff !== 0 && (
              <span className={`os-delta ${budgetDiff > 0 ? 'bad' : 'good'}`}>
                {budgetDiff > 0 ? `${t(locale, 'kpi.over')}${budgetDiff}` : `${t(locale, 'kpi.under')}${Math.abs(budgetDiff)}`}
              </span>
            )}
          </span>
          <span className="os-kpi-sub">{t(locale, 'kpi.budget')}</span>
        </button>
      )}

      {ratioRule?.enabled && (
        <button
          type="button"
          className={`os-kpi ${stats.ratioOverLimit ? 'danger' : ''}`}
          title={t(locale, 'kpi.ratioDesc')}
          onClick={() => onJumpSection('diag')}
        >
          <span className="os-kpi-label">{tl(locale, ratioRule.label)}</span>
          <span className="os-kpi-val">
            <strong>{stats.ratioPercent.toFixed(1)}%</strong>
            <span className={`os-pill-badge ${stats.ratioOverLimit ? 'bad' : 'ok'}`}>
              {stats.ratioOverLimit ? t(locale, 'kpi.ng') : t(locale, 'kpi.ok')}
            </span>
          </span>
          <span className="os-kpi-sub">
            ≤ {ratioRule.maxPercent}% ({stats.ratioNumeratorCount}/{stats.totalHeadcount})
          </span>
        </button>
      )}

      <button
        type="button"
        className="os-kpi"
        title={t(locale, 'kpi.managersDesc')}
        onClick={() => onJumpSection('stats')}
      >
        <span className="os-kpi-label">{t(locale, 'kpi.managers')}</span>
        <span className="os-kpi-val">
          <strong>{stats.managerCount}</strong>
          {delta(stats.managerCount, baseStats.managerCount)}
        </span>
        <span className="os-kpi-sub">
          {t(locale, 'kpi.span')} 1 : {stats.spanOfControl.toFixed(1)}
        </span>
      </button>

      <button
        type="button"
        className={`os-kpi ${stats.vacantSlots.length > 0 ? 'danger' : ''}`}
        title={t(locale, 'kpi.vacanciesDesc')}
        onClick={() => onJumpSection('diag', stats.vacantSlots[0]?.nodeId)}
      >
        <span className="os-kpi-label">{t(locale, 'kpi.vacancies')}</span>
        <span className="os-kpi-val">
          <strong>{stats.vacantSlots.length}</strong>
          {delta(stats.vacantSlots.length, baseStats.vacantSlots.length, true)}
        </span>
        <span className="os-kpi-sub">
          {stats.concurrentCount > 0 ? `${t(locale, 'canvas.concurrent')} ${stats.concurrentCount}` : '—'}
        </span>
      </button>

      <button
        type="button"
        className="os-kpi"
        title={t(locale, 'kpi.unitsDesc')}
        onClick={() => onJumpSection(compareBaseline ? 'diff' : 'stats')}
      >
        <span className="os-kpi-label">{t(locale, 'kpi.units')}</span>
        <span className="os-kpi-val">
          <strong>{stats.unitCount}</strong>
          {delta(stats.unitCount, baseStats.unitCount)}
        </span>
        <span className="os-kpi-sub">
          {template.levels
            .slice(1, 4)
            .map((l) => `${tl(locale, l.shortLabel)} ${stats.byLevel[l.id] || 0}`)
            .join(' · ')}
        </span>
      </button>

      <button
        type="button"
        className={`os-kpi ${stats.poolCount + stats.tbdCount > 0 ? 'warn' : ''}`}
        title={t(locale, 'kpi.unassignedDesc')}
        onClick={onOpenPool}
      >
        <span className="os-kpi-label">{t(locale, 'kpi.unassigned')}</span>
        <span className="os-kpi-val">
          <strong>{stats.poolCount}</strong>
          <small>
            + {stats.tbdCount} TBD
          </small>
        </span>
        <span className="os-kpi-sub">{t(locale, 'left.poolTab')}</span>
      </button>
    </div>
  );
};
