import React, { useMemo } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Edit3,
  Info,
  Plus,
  Trash2,
  UserMinus,
} from 'lucide-react';
import type { OrgStore } from '../store/useOrgStore';
import type { SuccessionReadiness } from '../types/org';
import { computeAge, computeYearsSince } from '../engine';
import { t, tl } from '../i18n';
import { PersonAvatar } from './LeftPanel';

interface RightPanelProps {
  store: OrgStore;
  rightTab: 'detail' | 'stats' | 'diag' | 'diff';
  onRightTabChange: (tab: 'detail' | 'stats' | 'diag' | 'diff') => void;
  onCollapse: () => void;
  onLocateNode: (nodeId: string) => void;
  onEditPersonFull: (personId: string) => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  store,
  rightTab,
  onRightTabChange,
  onCollapse,
  onLocateNode,
  onEditPersonFull,
}) => {
  const { locale, activeScenario, workspace, template, orgIndex, stats, diagnostics, diff, selection } = store;

  const selectedNode =
    selection?.kind === 'node' ? activeScenario.data.nodes[selection.id] : null;
  const selectedPerson =
    selection?.kind === 'person' ? workspace.people[selection.id] : null;

  const staffList = useMemo(
    () =>
      Object.values(workspace.people)
        .filter((p) => p.kind !== 'tbd')
        .sort((a, b) => a.name.localeCompare(b.name)),
    [workspace.people]
  );

  const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
  const warnCount = diagnostics.filter((d) => d.severity === 'warning').length;
  const infoCount = diagnostics.filter((d) => d.severity === 'info').length;
  const diffTotal = diff.unitDiffs.length + diff.personDiffs.length + diff.successorDiffs.length;

  return (
    <aside className="os-right">
      <div className="os-panel-header">
        <button
          type="button"
          className="os-icon-btn"
          onClick={onCollapse}
          title={t(locale, 'right.collapse')}
          aria-label={t(locale, 'right.collapse')}
        >
          <ChevronRight size={16} />
        </button>
        <div className="os-panel-tabs">
          <button
            type="button"
            className={rightTab === 'detail' ? 'active' : ''}
            onClick={() => onRightTabChange('detail')}
          >
            {t(locale, 'right.detailTab')}
          </button>
          <button
            type="button"
            className={rightTab === 'stats' ? 'active' : ''}
            onClick={() => onRightTabChange('stats')}
          >
            {t(locale, 'right.statsTab')}
          </button>
          <button
            type="button"
            className={rightTab === 'diag' ? 'active' : ''}
            onClick={() => onRightTabChange('diag')}
          >
            {t(locale, 'right.diagTab')}
            {errorCount + warnCount > 0 && (
              <span className={`os-count ${errorCount > 0 ? 'bad' : 'warn'}`}>
                {errorCount + warnCount}
              </span>
            )}
          </button>
          <button
            type="button"
            className={rightTab === 'diff' ? 'active' : ''}
            onClick={() => onRightTabChange('diff')}
          >
            {t(locale, 'right.diffTab')}
            {diffTotal > 0 && <span className="os-count">{diffTotal}</span>}
          </button>
        </div>
      </div>

      <div className="os-right-body">
        {rightTab === 'detail' && !selectedNode && !selectedPerson && (
          <div className="os-empty">{t(locale, 'right.selectHint')}</div>
        )}

        {/* ===== NODE INSPECTOR (FULL REAL-TIME EDIT) ===== */}
        {rightTab === 'detail' && selectedNode && (
          <div className="os-inspector">
            <section className="os-sec">
              <h4>{t(locale, 'right.nodeBasic')}</h4>
              <label className="os-field">
                <span>{t(locale, 'right.nodeName')}</span>
                <input
                  type="text"
                  className="os-input"
                  value={selectedNode.name}
                  onChange={(e) => store.updateUnit(selectedNode.id, { name: e.target.value })}
                />
              </label>

              <div className="os-grid-2">
                <label className="os-field">
                  <span>{t(locale, 'right.nodeLevel')}</span>
                  <select
                    className="os-select"
                    value={selectedNode.levelId}
                    onChange={(e) => store.updateUnit(selectedNode.id, { levelId: e.target.value })}
                  >
                    {template.levels.map((lv) => (
                      <option key={lv.id} value={lv.id}>
                        {tl(locale, lv.label)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="os-field">
                  <span>{tl(locale, template.rules.budgetLabel)}</span>
                  <input
                    type="number"
                    min={0}
                    className="os-input"
                    value={selectedNode.budget ?? ''}
                    onChange={(e) =>
                      store.updateUnit(selectedNode.id, {
                        budget: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)),
                      })
                    }
                  />
                </label>
              </div>

              <div className="os-grid-2">
                <label className="os-field">
                  <span>{t(locale, 'right.nodeExtra')}</span>
                  <input
                    type="number"
                    min={0}
                    className="os-input"
                    value={selectedNode.extraHeadcount ?? 0}
                    onChange={(e) =>
                      store.updateUnit(selectedNode.id, {
                        extraHeadcount: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </label>
                <label className="os-check-field">
                  <input
                    type="checkbox"
                    checked={!!selectedNode.excludeFromBudget}
                    onChange={(e) =>
                      store.updateUnit(selectedNode.id, { excludeFromBudget: e.target.checked })
                    }
                  />
                  <span>{t(locale, 'right.nodeExcludeBudget')}</span>
                </label>
              </div>

              <label className="os-field">
                <span>{t(locale, 'right.nodeNotes')}</span>
                <textarea
                  className="os-textarea"
                  rows={2}
                  value={selectedNode.notes || ''}
                  onChange={(e) => store.updateUnit(selectedNode.id, { notes: e.target.value })}
                />
              </label>

              <label className="os-field">
                <span>{t(locale, 'right.nodeException')}</span>
                <input
                  type="text"
                  className="os-input"
                  value={selectedNode.exceptionReason || ''}
                  onChange={(e) =>
                    store.updateUnit(selectedNode.id, { exceptionReason: e.target.value })
                  }
                />
              </label>
            </section>

            <section className="os-sec">
              <div className="os-sec-head">
                <h4>{t(locale, 'right.nodeSlots')} ({selectedNode.slots.length})</h4>
                <button
                  type="button"
                  className="os-btn compact"
                  onClick={() => {
                    const lv = template.levels.find((l) => l.id === selectedNode.levelId);
                    store.addUnitSlot(selectedNode.id, lv ? tl(locale, lv.defaultSlotRole) : 'Lead');
                  }}
                >
                  <Plus size={13} /> {t(locale, 'right.addSlot')}
                </button>
              </div>

              {selectedNode.slots.map((slot) => (
                <div key={slot.id} className="os-slot-editor">
                  <input
                    type="text"
                    className="os-input compact"
                    value={slot.role}
                    placeholder={t(locale, 'right.slotRolePlaceholder')}
                    onChange={(e) =>
                      store.updateUnitSlot(selectedNode.id, slot.id, { role: e.target.value })
                    }
                  />
                  <select
                    className="os-select compact"
                    value={slot.personId || ''}
                    onChange={(e) => {
                      const pid = e.target.value;
                      if (!pid) {
                        if (slot.personId && !slot.concurrent) {
                          store.sendToPool(slot.personId);
                        } else {
                          store.updateUnitSlot(selectedNode.id, slot.id, { personId: null, concurrent: false });
                        }
                      } else {
                        store.assignToSlot(selectedNode.id, slot.id, pid, slot.concurrent ? 'concurrent' : 'move');
                      }
                    }}
                  >
                    <option value="">— {t(locale, 'canvas.vacant')} —</option>
                    {staffList.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.employeeId ? `(${p.employeeId})` : ''}
                      </option>
                    ))}
                  </select>
                  <label className="os-mini-check" title={t(locale, 'right.toggleConcurrent')}>
                    <input
                      type="checkbox"
                      checked={!!slot.concurrent}
                      disabled={!slot.personId}
                      onChange={(e) =>
                        store.updateUnitSlot(selectedNode.id, slot.id, { concurrent: e.target.checked })
                      }
                    />
                    <span>{t(locale, 'canvas.concurrent')}</span>
                  </label>
                  <button
                    type="button"
                    className="os-icon-btn danger"
                    title={t(locale, 'right.deleteSlot')}
                    onClick={() => store.deleteUnitSlot(selectedNode.id, slot.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </section>

            <section className="os-sec">
              <h4>{t(locale, 'right.nodeMembers')} ({selectedNode.members.length})</h4>
              <div className="os-inline-list">
                {selectedNode.members.map((m) => {
                  const p = workspace.people[m.personId];
                  if (!p) return null;
                  return (
                    <div key={`${m.personId}-${m.concurrent ? 'c' : 'p'}`} className="os-mini-row">
                      <button
                        type="button"
                        className="os-link-btn"
                        onClick={() => store.setSelection({ kind: 'person', id: p.id })}
                      >
                        <PersonAvatar person={p} size="sm" />
                        <span>{p.name}</span>
                        {m.concurrent && <em className="os-con-tag">{t(locale, 'canvas.concurrent')}</em>}
                      </button>
                      <button
                        type="button"
                        className="os-icon-btn"
                        title={t(locale, 'left.poolTab')}
                        onClick={() => store.sendToPool(p.id)}
                      >
                        <UserMinus size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
              <select
                className="os-select"
                value=""
                onChange={(e) => {
                  if (e.target.value) store.assignAsMember(selectedNode.id, e.target.value);
                }}
              >
                <option value="">{t(locale, 'right.quickAddMember')}</option>
                {staffList.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.title ? `— ${p.title}` : ''}
                  </option>
                ))}
              </select>
            </section>

            <section className="os-sec">
              <h4>{t(locale, 'right.nodeSuccessors')} ({selectedNode.successors.length})</h4>
              <div className="os-inline-list">
                {selectedNode.successors.map((sc) => {
                  const p = workspace.people[sc.personId];
                  if (!p) return null;
                  return (
                    <div key={sc.personId} className="os-mini-row">
                      <button
                        type="button"
                        className="os-link-btn"
                        onClick={() => store.setSelection({ kind: 'person', id: p.id })}
                      >
                        <PersonAvatar person={p} size="sm" />
                        <span>{p.name}</span>
                      </button>
                      <select
                        className="os-select compact"
                        value={sc.readiness}
                        onChange={(e) =>
                          store.setUnitSuccessorReadiness(
                            selectedNode.id,
                            sc.personId,
                            e.target.value as SuccessionReadiness
                          )
                        }
                      >
                        <option value="now">{t(locale, 'right.readinessNow')}</option>
                        <option value="mid">{t(locale, 'right.readinessMid')}</option>
                        <option value="far">{t(locale, 'right.readinessFar')}</option>
                      </select>
                      <button
                        type="button"
                        className="os-icon-btn danger"
                        onClick={() => store.removeUnitSuccessor(selectedNode.id, sc.personId)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
              <select
                className="os-select"
                value=""
                onChange={(e) => {
                  if (e.target.value) store.addUnitSuccessor(selectedNode.id, e.target.value, 'mid');
                }}
              >
                <option value="">{t(locale, 'right.quickAddSuccessor')}</option>
                {staffList
                  .filter((p) => !selectedNode.successors.some((s) => s.personId === p.id))
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </section>

            <div className="os-inspector-foot">
              <button
                type="button"
                className="os-btn"
                onClick={() => store.addChildUnit(selectedNode.id)}
              >
                <Plus size={14} /> {t(locale, 'canvas.addChild')}
              </button>
              {selectedNode.id !== activeScenario.data.rootId && (
                <button
                  type="button"
                  className="os-btn danger"
                  onClick={() => {
                    if (
                      window.confirm(
                        t(locale, 'right.deleteNodeConfirm', { name: selectedNode.name })
                      )
                    ) {
                      store.deleteUnit(selectedNode.id);
                    }
                  }}
                >
                  <Trash2 size={14} /> {t(locale, 'right.deleteNode')}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ===== PERSON INSPECTOR (FULL REAL-TIME EDIT SYNCED WITH TALENT DIRECTORY) ===== */}
        {rightTab === 'detail' && selectedPerson && (
          <div className="os-inspector">
            <div className="os-person-banner">
              <PersonAvatar person={selectedPerson} size="lg" />
              <div className="os-person-banner-info">
                <h3>{selectedPerson.name}</h3>
                {selectedPerson.englishName && <small>{selectedPerson.englishName}</small>}
                <div className="os-person-banner-meta">
                  {computeAge(selectedPerson.birthDate) != null && (
                    <span>
                      {computeAge(selectedPerson.birthDate)} {t(locale, 'talent.ageUnit')}
                    </span>
                  )}
                  {computeYearsSince(selectedPerson.joinDate) != null && (
                    <span>
                      {computeYearsSince(selectedPerson.joinDate)} {t(locale, 'talent.years')}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="os-btn compact primary"
                onClick={() => onEditPersonFull(selectedPerson.id)}
              >
                <Edit3 size={13} /> {t(locale, 'talent.edit')}
              </button>
            </div>

            <section className="os-sec">
              <h4>{t(locale, 'right.personBasic')}</h4>
              <div className="os-grid-2">
                <label className="os-field">
                  <span>{t(locale, 'personForm.name')}</span>
                  <input
                    type="text"
                    className="os-input"
                    value={selectedPerson.name}
                    onChange={(e) =>
                      store.upsertPerson({ ...selectedPerson, name: e.target.value }, false)
                    }
                  />
                </label>
                <label className="os-field">
                  <span>{t(locale, 'personForm.employeeId')}</span>
                  <input
                    type="text"
                    className="os-input"
                    value={selectedPerson.employeeId || ''}
                    onChange={(e) =>
                      store.upsertPerson({ ...selectedPerson, employeeId: e.target.value }, false)
                    }
                  />
                </label>
              </div>

              <div className="os-grid-2">
                <label className="os-field">
                  <span>{t(locale, 'personForm.rank')}</span>
                  <select
                    className="os-select"
                    value={selectedPerson.level}
                    onChange={(e) =>
                      store.upsertPerson({ ...selectedPerson, level: e.target.value }, false)
                    }
                  >
                    <option value="">—</option>
                    {template.ranks.map((rk) => (
                      <option key={rk.id} value={rk.id}>
                        {tl(locale, rk.label)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="os-field">
                  <span>{t(locale, 'personForm.category')}</span>
                  <select
                    className="os-select"
                    value={selectedPerson.category}
                    onChange={(e) =>
                      store.upsertPerson({ ...selectedPerson, category: e.target.value }, false)
                    }
                  >
                    {template.categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {tl(locale, cat.label)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="os-grid-2">
                <label className="os-field">
                  <span>{t(locale, 'personForm.title')}</span>
                  <input
                    type="text"
                    className="os-input"
                    value={selectedPerson.title || ''}
                    onChange={(e) =>
                      store.upsertPerson({ ...selectedPerson, title: e.target.value }, false)
                    }
                  />
                </label>
                <label className="os-field">
                  <span>{t(locale, 'personForm.location')}</span>
                  <input
                    type="text"
                    className="os-input"
                    value={selectedPerson.location || ''}
                    onChange={(e) =>
                      store.upsertPerson({ ...selectedPerson, location: e.target.value }, false)
                    }
                  />
                </label>
              </div>

              <div className="os-grid-2">
                <label className="os-field">
                  <span>{t(locale, 'personForm.birthDate')}</span>
                  <input
                    type="text"
                    className="os-input"
                    placeholder="1988-06"
                    value={selectedPerson.birthDate || ''}
                    onChange={(e) =>
                      store.upsertPerson({ ...selectedPerson, birthDate: e.target.value }, false)
                    }
                  />
                </label>
                <label className="os-field">
                  <span>{t(locale, 'personForm.joinDate')}</span>
                  <input
                    type="text"
                    className="os-input"
                    placeholder="2020-04-01"
                    value={selectedPerson.joinDate || ''}
                    onChange={(e) =>
                      store.upsertPerson({ ...selectedPerson, joinDate: e.target.value }, false)
                    }
                  />
                </label>
              </div>

              <div className="os-grid-2">
                <label className="os-field">
                  <span>{t(locale, 'personForm.education')}</span>
                  <input
                    type="text"
                    className="os-input"
                    value={selectedPerson.education || ''}
                    onChange={(e) =>
                      store.upsertPerson({ ...selectedPerson, education: e.target.value }, false)
                    }
                  />
                </label>
                <label className="os-field">
                  <span>{t(locale, 'personForm.major')}</span>
                  <input
                    type="text"
                    className="os-input"
                    value={selectedPerson.major || ''}
                    onChange={(e) =>
                      store.upsertPerson({ ...selectedPerson, major: e.target.value }, false)
                    }
                  />
                </label>
              </div>

              <label className="os-field">
                <span>{t(locale, 'personForm.email')}</span>
                <input
                  type="email"
                  className="os-input"
                  value={selectedPerson.email || ''}
                  onChange={(e) =>
                    store.upsertPerson({ ...selectedPerson, email: e.target.value }, false)
                  }
                />
              </label>

              {template.customFields.length > 0 && (
                <>
                  <h5>{t(locale, 'personForm.customFieldsTitle')}</h5>
                  <div className="os-grid-2">
                    {template.customFields.map((cf) => (
                      <label key={cf.key} className="os-field">
                        <span>{tl(locale, cf.label)}</span>
                        {cf.type === 'select' && cf.options ? (
                          <select
                            className="os-select"
                            value={selectedPerson.customFields[cf.key] || ''}
                            onChange={(e) =>
                              store.upsertPerson(
                                {
                                  ...selectedPerson,
                                  customFields: {
                                    ...selectedPerson.customFields,
                                    [cf.key]: e.target.value,
                                  },
                                },
                                false
                              )
                            }
                          >
                            <option value="">—</option>
                            {cf.options.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {tl(locale, opt.label)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            className="os-input"
                            value={selectedPerson.customFields[cf.key] || ''}
                            onChange={(e) =>
                              store.upsertPerson(
                                {
                                  ...selectedPerson,
                                  customFields: {
                                    ...selectedPerson.customFields,
                                    [cf.key]: e.target.value,
                                  },
                                },
                                false
                              )
                            }
                          />
                        )}
                      </label>
                    ))}
                  </div>
                </>
              )}

              <label className="os-field">
                <span>{t(locale, 'personForm.certifications')}</span>
                <input
                  type="text"
                  className="os-input"
                  value={selectedPerson.certifications || ''}
                  onChange={(e) =>
                    store.upsertPerson({ ...selectedPerson, certifications: e.target.value }, false)
                  }
                />
              </label>

              <label className="os-field">
                <span>{t(locale, 'personForm.notes')}</span>
                <textarea
                  className="os-textarea"
                  rows={2}
                  value={selectedPerson.notes || ''}
                  onChange={(e) =>
                    store.upsertPerson({ ...selectedPerson, notes: e.target.value }, false)
                  }
                />
              </label>
            </section>

            {selectedPerson.experience.length > 0 && (
              <section className="os-sec">
                <h4>{t(locale, 'personForm.experienceTitle')}</h4>
                <div className="os-timeline">
                  {selectedPerson.experience.map((ex) => (
                    <div key={ex.id} className={`os-tl-item ${ex.isCurrent ? 'current' : ''}`}>
                      <span className="os-tl-period">{ex.period}</span>
                      <span className="os-tl-desc">{ex.description}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="os-inspector-foot">
              <button
                type="button"
                className="os-btn"
                onClick={() => onEditPersonFull(selectedPerson.id)}
              >
                <Edit3 size={14} /> {t(locale, 'right.editFullProfile')}
              </button>
              <button
                type="button"
                className="os-btn danger"
                onClick={() => {
                  if (
                    window.confirm(
                      t(locale, 'right.deletePersonConfirm', { name: selectedPerson.name })
                    )
                  ) {
                    store.deletePerson(selectedPerson.id);
                  }
                }}
              >
                <Trash2 size={14} /> {t(locale, 'right.deletePerson')}
              </button>
            </div>
          </div>
        )}

        {/* ===== STATS TAB ===== */}
        {rightTab === 'stats' && (
          <div className="os-inspector">
            <section className="os-sec">
              <h4>{t(locale, 'right.statsByCategory')}</h4>
              <div className="os-stacked-bar">
                {template.categories.map((cat) => {
                  const count = stats.byCategory[cat.id] || 0;
                  const pct = stats.totalHeadcount > 0 ? (count / stats.totalHeadcount) * 100 : 0;
                  if (pct <= 0) return null;
                  return (
                    <div
                      key={cat.id}
                      style={{ width: `${pct}%`, background: cat.color }}
                      title={`${tl(locale, cat.label)}: ${count} (${pct.toFixed(1)}%)`}
                    />
                  );
                })}
              </div>
              <table className="os-mini-table">
                <tbody>
                  {template.categories.map((cat) => {
                    const count = stats.byCategory[cat.id] || 0;
                    const pct = stats.totalHeadcount > 0 ? (count / stats.totalHeadcount) * 100 : 0;
                    return (
                      <tr key={cat.id}>
                        <td>
                          <span className="os-dot" style={{ background: cat.color }} />
                          {tl(locale, cat.label)}
                        </td>
                        <td className="num">{count}</td>
                        <td className="num muted">{pct.toFixed(1)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>

            <section className="os-sec">
              <h4>{t(locale, 'right.statsByUnit')}</h4>
              <table className="os-mini-table">
                <thead>
                  <tr>
                    <th>{t(locale, 'right.nodeName')}</th>
                    <th className="num">{t(locale, 'kpi.totalHeadcount')}</th>
                    <th className="num">{tl(locale, template.rules.budgetLabel)}</th>
                  </tr>
                </thead>
                <tbody>
                  {(activeScenario.data.nodes[activeScenario.data.rootId]?.children || []).map(
                    (cid) => {
                      const n = activeScenario.data.nodes[cid];
                      if (!n) return null;
                      const hc = orgIndex.headcount[cid] || 0;
                      return (
                        <tr
                          key={cid}
                          className="clickable"
                          onClick={() => {
                            store.setSelection({ kind: 'node', id: cid });
                            onLocateNode(cid);
                          }}
                        >
                          <td>{n.name}</td>
                          <td className="num">{hc}</td>
                          <td className="num">{n.budget ?? '—'}</td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </section>

            <section className="os-sec">
              <h4>{t(locale, 'right.statsByRank')}</h4>
              <table className="os-mini-table">
                <tbody>
                  {template.ranks.map((rk) => (
                    <tr key={rk.id}>
                      <td>{tl(locale, rk.label)}</td>
                      <td className="num">{stats.byRank[rk.id] || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        )}

        {/* ===== DIAGNOSTICS TAB ===== */}
        {rightTab === 'diag' && (
          <div className="os-inspector">
            {diagnostics.length === 0 ? (
              <div className="os-healthy">
                <CheckCircle2 size={24} />
                <p>{t(locale, 'right.diagHealthy')}</p>
              </div>
            ) : (
              <>
                <div className="os-diag-summary">
                  {t(locale, 'right.diagSummary', {
                    errors: errorCount,
                    warnings: warnCount,
                    infos: infoCount,
                  })}
                </div>
                <div className="os-diag-list">
                  {diagnostics.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={`os-diag-item ${d.severity}`}
                      onClick={() => {
                        if (d.personId) {
                          store.setSelection({ kind: 'person', id: d.personId });
                        } else if (d.nodeId) {
                          store.setSelection({ kind: 'node', id: d.nodeId });
                        }
                        if (d.nodeId) onLocateNode(d.nodeId);
                        onRightTabChange('detail');
                      }}
                    >
                      <span className="os-diag-icon">
                        {d.severity === 'error' ? (
                          <AlertCircle size={15} />
                        ) : d.severity === 'warning' ? (
                          <AlertTriangle size={15} />
                        ) : (
                          <Info size={15} />
                        )}
                      </span>
                      <span className="os-diag-text">
                        <strong>{d.title}</strong>
                        {d.detail && <small>{d.detail}</small>}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ===== DIFF TAB ===== */}
        {rightTab === 'diff' && (
          <div className="os-inspector">
            {diffTotal === 0 ? (
              <div className="os-empty">{t(locale, 'right.diffNone')}</div>
            ) : (
              <>
                {diff.unitDiffs.length > 0 && (
                  <section className="os-sec">
                    <h4>{t(locale, 'right.diffUnits')} ({diff.unitDiffs.length})</h4>
                    {diff.unitDiffs.map((u, idx) => (
                      <div
                        key={idx}
                        className="os-diff-row"
                        onClick={() => {
                          if (activeScenario.data.nodes[u.nodeId]) {
                            store.setSelection({ kind: 'node', id: u.nodeId });
                            onLocateNode(u.nodeId);
                          }
                        }}
                      >
                        <span className={`os-diff-badge ${u.kind}`}>
                          {u.kind === 'added'
                            ? t(locale, 'right.unitAdded')
                            : u.kind === 'removed'
                              ? t(locale, 'right.unitRemoved')
                              : t(locale, 'right.unitModified')}
                        </span>
                        <strong>{u.name}</strong>
                        {u.detail && <small>{u.detail}</small>}
                      </div>
                    ))}
                  </section>
                )}

                {diff.personDiffs.length > 0 && (
                  <section className="os-sec">
                    <h4>{t(locale, 'right.diffPeople')} ({diff.personDiffs.length})</h4>
                    {diff.personDiffs.map((p, idx) => (
                      <div
                        key={idx}
                        className="os-diff-row"
                        onClick={() => {
                          store.setSelection({ kind: 'person', id: p.personId });
                          if (p.nodeId) onLocateNode(p.nodeId);
                        }}
                      >
                        <span className={`os-diff-badge ${p.kind}`}>
                          {p.kind === 'to_pool'
                            ? t(locale, 'right.personToPool')
                            : p.kind === 'appointed'
                              ? t(locale, 'right.personPromoted')
                              : t(locale, 'right.personMoved')}
                        </span>
                        <strong>{p.personName}</strong>
                        <small>
                          {p.from} → {p.to}
                        </small>
                      </div>
                    ))}
                  </section>
                )}

                {diff.successorDiffs.length > 0 && (
                  <section className="os-sec">
                    <h4>{t(locale, 'right.diffSuccessors')} ({diff.successorDiffs.length})</h4>
                    {diff.successorDiffs.map((s, idx) => (
                      <div
                        key={idx}
                        className="os-diff-row"
                        onClick={() => {
                          store.setSelection({ kind: 'node', id: s.nodeId });
                          onLocateNode(s.nodeId);
                        }}
                      >
                        <span className={`os-diff-badge ${s.kind}`}>
                          {s.kind === 'added' ? '+' : '−'}
                        </span>
                        <strong>{s.personName}</strong>
                        <small>{s.nodeName}</small>
                      </div>
                    ))}
                  </section>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
