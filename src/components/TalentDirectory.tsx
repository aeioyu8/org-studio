import React, { useId, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  Edit3,
  MapPin,
  Search,
  Upload,
  UserPlus,
} from 'lucide-react';
import type { OrgStore } from '../store/useOrgStore';
import type { Person } from '../types/org';
import { computeAge, computeYearsSince, getNodePath } from '../engine';
import { exportDirectoryCsv, triggerDownload } from '../engine/export';
import { t, tl } from '../i18n';
import { PersonAvatar } from './LeftPanel';
import { ModalDialog } from './ModalDialog';

interface TalentDirectoryProps {
  store: OrgStore;
  onEditPerson: (personId: string) => void;
  onAddPerson: () => void;
  onOpenImport: () => void;
  onLocateInChart: (personId: string, nodeId?: string) => void;
}

type SortKey = 'name' | 'rank' | 'org' | 'birth' | 'tenure' | 'edu';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export const TalentDirectory: React.FC<TalentDirectoryProps> = ({
  store,
  onEditPerson,
  onAddPerson,
  onOpenImport,
  onLocateInChart,
}) => {
  const { locale, workspace, activeScenario, orgIndex, template } = store;
  const captionId = useId();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [rankFilter, setRankFilter] = useState('ALL');
  const [compact, setCompact] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<'ascending' | 'descending'>('ascending');
  const [sortStatus, setSortStatus] = useState('');
  const [lightboxPerson, setLightboxPerson] = useState<Person | null>(null);

  const rankMap = useMemo(
    () => Object.fromEntries(template.ranks.map((r, i) => [r.id, { label: tl(locale, r.label), order: i }])),
    [template.ranks, locale]
  );
  const catMap = useMemo(
    () => Object.fromEntries(template.categories.map((c) => [c.id, { label: tl(locale, c.label), color: c.color }])),
    [template.categories, locale]
  );
  const visibleCustomFields = useMemo(
    () => template.customFields.filter((cf) => cf.showInTable).slice(0, 3),
    [template.customFields]
  );

  const allStaff = useMemo(
    () => Object.values(workspace.people).filter((p) => p.kind !== 'tbd'),
    [workspace.people]
  );

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = allStaff.filter((p) => {
      if (catFilter !== 'ALL' && p.category !== catFilter) return false;
      if (rankFilter !== 'ALL' && p.level !== rankFilter) return false;
      if (!q) return true;
      const pl = orgIndex.primaryOf[p.id];
      const orgPath = pl ? getNodePath(activeScenario.data, orgIndex, pl.nodeId) : '';
      const hay = [
        p.name,
        p.englishName,
        p.employeeId,
        p.department,
        p.title,
        orgPath,
        pl?.role,
        p.education,
        p.major,
        p.location,
        p.email,
        p.phone,
        p.certifications,
        p.awards,
        p.tags.join(' '),
        p.experience.map((e) => `${e.period} ${e.description}`).join(' '),
        Object.values(p.customFields).join(' '),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    if (!sortKey) return rows;

    const factor = sortDir === 'ascending' ? 1 : -1;
    return [...rows].sort((a, b) => {
      switch (sortKey) {
        case 'name':
          return factor * collator.compare(a.name, b.name);
        case 'rank': {
          const oa = rankMap[a.level]?.order ?? 999;
          const ob = rankMap[b.level]?.order ?? 999;
          return factor * (oa - ob);
        }
        case 'org': {
          const pa = orgIndex.primaryOf[a.id];
          const pb = orgIndex.primaryOf[b.id];
          const oa = pa ? getNodePath(activeScenario.data, orgIndex, pa.nodeId) : 'zzz';
          const ob = pb ? getNodePath(activeScenario.data, orgIndex, pb.nodeId) : 'zzz';
          return factor * collator.compare(oa, ob);
        }
        case 'birth':
          return factor * collator.compare(a.birthDate || '9999', b.birthDate || '9999');
        case 'tenure': {
          const ta = computeYearsSince(a.joinDate) ?? -1;
          const tb = computeYearsSince(b.joinDate) ?? -1;
          return factor * (ta - tb);
        }
        case 'edu':
          return factor * collator.compare(a.education || '', b.education || '');
        default:
          return 0;
      }
    });
  }, [allStaff, query, catFilter, rankFilter, sortKey, sortDir, orgIndex, activeScenario.data, rankMap]);

  const toggleSort = (key: SortKey, colLabel: string) => {
    const nextDir: 'ascending' | 'descending' =
      sortKey === key && sortDir === 'ascending' ? 'descending' : 'ascending';
    setSortKey(key);
    setSortDir(nextDir);
    setSortStatus(`Sorted by ${colLabel}, ${nextDir}, ${filteredAndSorted.length} rows`);
  };

  const handleExportCsv = () => {
    const csv = exportDirectoryCsv(
      workspace.people,
      activeScenario.data,
      orgIndex,
      template,
      locale
    );
    triggerDownload(
      `orgstudio-talent-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    store.showToast(t(locale, 'toast.copied'));
  };

  const renderSortButton = (key: SortKey, label: string) => (
    <button
      type="button"
      className="os-sort-btn"
      aria-description="Sortable"
      onClick={() => toggleSort(key, label)}
    >
      <span>{label}</span>
      <span className="os-sort-icon" aria-hidden="true">
        {sortKey !== key ? (
          <ArrowUpDown size={12} />
        ) : sortDir === 'ascending' ? (
          <ArrowUp size={12} />
        ) : (
          <ArrowDown size={12} />
        )}
      </span>
    </button>
  );

  return (
    <div className="os-talent-view">
      <div className="os-talent-wrap">
        <div className="os-talent-header">
          <div>
            <h2>{t(locale, 'talent.title')}</h2>
            <p className="os-muted">{t(locale, 'talent.subtitle')}</p>
          </div>
          <div className="os-talent-actions">
            <button type="button" className="os-btn primary" onClick={onAddPerson}>
              <UserPlus size={14} /> {t(locale, 'talent.addPerson')}
            </button>
            <button type="button" className="os-btn" onClick={onOpenImport}>
              <Upload size={14} /> {t(locale, 'talent.importResume')}
            </button>
            <button type="button" className="os-btn" onClick={handleExportCsv}>
              <Download size={14} /> {t(locale, 'talent.exportCsv')}
            </button>
          </div>
        </div>

        <div className="os-talent-toolbar">
          <div className="os-search-box wide">
            <Search size={14} className="os-search-icon" />
            <input
              type="search"
              className="os-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(locale, 'talent.searchPlaceholder')}
              aria-label={t(locale, 'talent.searchPlaceholder')}
            />
          </div>

          <select
            className="os-select"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label={t(locale, 'talent.allCategories')}
          >
            <option value="ALL">{t(locale, 'talent.allCategories')}</option>
            {template.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {tl(locale, c.label)}
              </option>
            ))}
          </select>

          <select
            className="os-select"
            value={rankFilter}
            onChange={(e) => setRankFilter(e.target.value)}
            aria-label={t(locale, 'talent.allRanks')}
          >
            <option value="ALL">{t(locale, 'talent.allRanks')}</option>
            {template.ranks.map((r) => (
              <option key={r.id} value={r.id}>
                {tl(locale, r.label)}
              </option>
            ))}
          </select>

          <span className="os-muted os-count-label">
            {t(locale, 'talent.showing', {
              shown: filteredAndSorted.length,
              total: allStaff.length,
            })}
          </span>

          <div className="os-spacer" />

          <button
            type="button"
            className="os-btn"
            onClick={() => setCompact((c) => !c)}
          >
            {compact ? t(locale, 'talent.detailMode') : t(locale, 'talent.compactMode')}
          </button>
        </div>

        <div className="os-sr-only" role="status" aria-live="polite">
          {sortStatus}
        </div>

        <div
          className={`os-table-region ${compact ? 'compact' : ''}`}
          tabIndex={0}
          role="region"
          aria-labelledby={captionId}
        >
          <table className="os-table">
            <caption id={captionId} className="os-sr-only">
              {t(locale, 'talent.title')}
            </caption>
            <thead>
              <tr>
                <th scope="col">{t(locale, 'talent.colPhoto')}</th>
                <th scope="col" aria-sort={sortKey === 'name' ? sortDir : undefined}>
                  {renderSortButton('name', t(locale, 'talent.colName'))}
                </th>
                <th scope="col" aria-sort={sortKey === 'rank' ? sortDir : undefined}>
                  {renderSortButton('rank', t(locale, 'talent.colRank'))}
                </th>
                <th scope="col" aria-sort={sortKey === 'org' ? sortDir : undefined}>
                  {renderSortButton('org', t(locale, 'talent.colOrgPos'))}
                </th>
                <th scope="col" aria-sort={sortKey === 'birth' ? sortDir : undefined}>
                  {renderSortButton('birth', t(locale, 'talent.colGenderBirth'))}
                </th>
                <th scope="col" aria-sort={sortKey === 'tenure' ? sortDir : undefined}>
                  {renderSortButton('tenure', t(locale, 'talent.colJoinTenure'))}
                </th>
                <th scope="col" aria-sort={sortKey === 'edu' ? sortDir : undefined}>
                  {renderSortButton('edu', t(locale, 'talent.colEdu'))}
                </th>
                {visibleCustomFields.map((cf) => (
                  <th key={cf.key} scope="col">
                    {tl(locale, cf.label)}
                  </th>
                ))}
                <th scope="col">{t(locale, 'talent.colExp')}</th>
                <th scope="col">{t(locale, 'talent.colCertAward')}</th>
                <th scope="col">{t(locale, 'talent.colContact')}</th>
                <th scope="col">{t(locale, 'talent.colActions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSorted.length === 0 ? (
                <tr>
                  <td colSpan={11 + visibleCustomFields.length} className="os-empty-cell">
                    {t(locale, 'talent.noData')}
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((p) => {
                  const pl = orgIndex.primaryOf[p.id];
                  const orgPath = pl ? getNodePath(activeScenario.data, orgIndex, pl.nodeId) : '';
                  const age = computeAge(p.birthDate);
                  const tenure = computeYearsSince(p.joinDate);
                  const cat = catMap[p.category];
                  return (
                    <tr key={p.id}>
                      <td data-label={t(locale, 'talent.colPhoto')}>
                        <button
                          type="button"
                          className="os-photo-btn"
                          onClick={() => p.photo && setLightboxPerson(p)}
                          title={p.name}
                        >
                          <PersonAvatar person={p} size="md" />
                        </button>
                      </td>
                      <th scope="row" className="os-name-cell">
                        <button
                          type="button"
                          className="os-table-name-btn"
                          onClick={() => onEditPerson(p.id)}
                        >
                          <strong>{p.name}</strong>
                          {p.englishName && <small>{p.englishName}</small>}
                          {p.employeeId && <span className="os-id-pill">{p.employeeId}</span>}
                        </button>
                      </th>
                      <td data-label={t(locale, 'talent.colRank')}>
                        <div>{rankMap[p.level]?.label || p.level || '—'}</div>
                        {cat && (
                          <span
                            className="os-cat-pill"
                            style={{ borderColor: cat.color, color: cat.color }}
                          >
                            {cat.label}
                          </span>
                        )}
                      </td>
                      <td data-label={t(locale, 'talent.colOrgPos')}>
                        <div className="os-org-cell">
                          {pl ? (
                            <>
                              <strong>{orgPath || activeScenario.data.nodes[pl.nodeId]?.name}</strong>
                              <small>
                                {[pl.role, p.title && p.title !== pl.role ? p.title : '']
                                  .filter(Boolean)
                                  .join(' · ')}
                              </small>
                            </>
                          ) : (
                            <>
                              <span className="os-unassigned-text">{t(locale, 'left.notInChart')}</span>
                              {p.title && <small>{p.title}</small>}
                            </>
                          )}
                        </div>
                      </td>
                      <td data-label={t(locale, 'talent.colGenderBirth')} className="os-nowrap">
                        {p.gender || '—'}
                        {p.birthDate ? ` · ${p.birthDate}` : ''}
                        {age != null && <small className="os-block-sub">{age} {t(locale, 'talent.ageUnit')}</small>}
                      </td>
                      <td data-label={t(locale, 'talent.colJoinTenure')} className="os-nowrap">
                        {p.joinDate || '—'}
                        {tenure != null && (
                          <small className="os-block-sub">
                            {tenure} {t(locale, 'talent.years')}
                          </small>
                        )}
                      </td>
                      <td data-label={t(locale, 'talent.colEdu')}>
                        <div>{p.education || '—'}</div>
                        {p.major && <small className="os-block-sub">{p.major}</small>}
                      </td>
                      {visibleCustomFields.map((cf) => (
                        <td key={cf.key} data-label={tl(locale, cf.label)}>
                          {p.customFields[cf.key] || '—'}
                        </td>
                      ))}
                      <td data-label={t(locale, 'talent.colExp')} className="os-exp-cell">
                        {p.experience.length === 0 ? (
                          <span className="os-muted">—</span>
                        ) : (
                          <div className="os-exp-list">
                            {p.experience.map((ex) => (
                              <div key={ex.id} className={`os-exp-line ${ex.isCurrent ? 'cur' : ''}`}>
                                <span className="os-exp-p">{ex.period}</span>
                                <span className="os-exp-d">{ex.description}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td data-label={t(locale, 'talent.colCertAward')}>
                        {p.certifications && <div>{p.certifications}</div>}
                        {p.awards && <small className="os-block-sub">{p.awards}</small>}
                        {!p.certifications && !p.awards && <span className="os-muted">—</span>}
                      </td>
                      <td data-label={t(locale, 'talent.colContact')}>
                        {p.email && <div className="os-mail">{p.email}</div>}
                        {p.phone && <div className="os-nowrap">{p.phone}</div>}
                        {p.location && <small className="os-block-sub">{p.location}</small>}
                      </td>
                      <td data-label={t(locale, 'talent.colActions')} className="os-nowrap">
                        <div className="os-row-actions">
                          <button
                            type="button"
                            className="os-btn compact"
                            onClick={() => onEditPerson(p.id)}
                          >
                            <Edit3 size={12} /> {t(locale, 'talent.edit')}
                          </button>
                          <button
                            type="button"
                            className="os-btn compact"
                            onClick={() => onLocateInChart(p.id, pl?.nodeId)}
                          >
                            <MapPin size={12} /> {t(locale, 'talent.locate')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ModalDialog
        open={lightboxPerson !== null}
        title={lightboxPerson?.name || ''}
        onClose={() => setLightboxPerson(null)}
        width="sm"
      >
        {lightboxPerson?.photo && (
          <div className="os-lightbox">
            <img src={lightboxPerson.photo} alt={lightboxPerson.name} />
            <p className="os-muted">
              {lightboxPerson.title} {lightboxPerson.employeeId ? `· ${lightboxPerson.employeeId}` : ''}
            </p>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
