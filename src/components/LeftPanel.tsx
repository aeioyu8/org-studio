import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  Plus,
  Search,
  UserPlus,
} from 'lucide-react';
import type { OrgStore } from '../store/useOrgStore';
import type { Person } from '../types/org';
import { t, tl } from '../i18n';

interface LeftPanelProps {
  store: OrgStore;
  leftTab: 'talent' | 'pool';
  onLeftTabChange: (tab: 'talent' | 'pool') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onCollapse: () => void;
  onLocateNode: (nodeId: string) => void;
  onOpenAddPerson: () => void;
}

export function personAvatarColor(name: string): string {
  const palette = ['#2563eb', '#7c3aed', '#0d9488', '#d97706', '#db2777', '#059669', '#4f46e5'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return palette[Math.abs(hash) % palette.length];
}

export const PersonAvatar: React.FC<{ person: Person; size?: 'sm' | 'md' | 'lg' }> = ({
  person,
  size = 'md',
}) => {
  if (person.kind === 'tbd') {
    return <span className={`os-avatar os-avatar-${size} tbd`}>?</span>;
  }
  if (person.photo) {
    return (
      <span className={`os-avatar os-avatar-${size}`}>
        <img src={person.photo} alt={person.name} draggable={false} />
      </span>
    );
  }
  const initial = (person.name.trim()[0] || '?').toUpperCase();
  return (
    <span
      className={`os-avatar os-avatar-${size}`}
      style={{ background: personAvatarColor(person.name) }}
    >
      {initial}
    </span>
  );
};

export const LeftPanel: React.FC<LeftPanelProps> = ({
  store,
  leftTab,
  onLeftTabChange,
  searchQuery,
  onSearchChange,
  onCollapse,
  onLocateNode,
  onOpenAddPerson,
}) => {
  const { locale, workspace, activeScenario, orgIndex, template, stats, diff, selection } = store;
  const [filterChip, setFilterChip] = useState<string>('ALL');
  const [dropActive, setDropActive] = useState(false);

  const rankMap = useMemo(
    () => Object.fromEntries(template.ranks.map((r) => [r.id, tl(locale, r.label)])),
    [template.ranks, locale]
  );

  const successorSet = useMemo(() => {
    const s = new Set<string>();
    for (const node of Object.values(activeScenario.data.nodes)) {
      for (const sc of node.successors) s.add(sc.personId);
    }
    return s;
  }, [activeScenario.data.nodes]);

  const allStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return Object.values(workspace.people)
      .filter((p) => p.kind !== 'tbd')
      .filter((p) => {
        if (filterChip === 'UNASSIGNED') return !orgIndex.primaryOf[p.id];
        if (filterChip === 'MOVED') return diff.changedPersonIds.has(p.id);
        if (filterChip === 'SUCC') return successorSet.has(p.id);
        if (filterChip !== 'ALL') return p.level === filterChip;
        return true;
      })
      .filter((p) => {
        if (!q) return true;
        const pl = orgIndex.primaryOf[p.id];
        const unitName = pl ? activeScenario.data.nodes[pl.nodeId]?.name || '' : '';
        const haystack = [
          p.name,
          p.englishName,
          p.employeeId,
          p.title,
          p.department,
          unitName,
          pl?.role,
          p.education,
          p.major,
          p.tags.join(' '),
          p.experience.map((e) => e.description).join(' '),
          Object.values(p.customFields).join(' '),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [
    workspace.people,
    searchQuery,
    filterChip,
    orgIndex.primaryOf,
    diff.changedPersonIds,
    successorSet,
    activeScenario.data.nodes,
  ]);

  const poolPeople = useMemo(
    () =>
      Object.values(workspace.people).filter(
        (p) => p.kind !== 'tbd' && !orgIndex.primaryOf[p.id]
      ),
    [workspace.people, orgIndex.primaryOf]
  );

  const tbdPeople = useMemo(
    () => Object.values(workspace.people).filter((p) => p.kind === 'tbd'),
    [workspace.people]
  );

  const handleDragStartPerson = (e: React.DragEvent, personId: string) => {
    e.dataTransfer.setData('application/x-orgstudio-person', JSON.stringify({ personId }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOverPanel = (e: React.DragEvent) => {
    if (e.dataTransfer.types.includes('application/x-orgstudio-person')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      setDropActive(true);
    }
  };

  const handleDropOnPanel = (e: React.DragEvent) => {
    e.preventDefault();
    setDropActive(false);
    const raw = e.dataTransfer.getData('application/x-orgstudio-person');
    if (!raw) return;
    try {
      const payload = JSON.parse(raw) as { personId: string; fromSuccessorNodeId?: string };
      if (payload.fromSuccessorNodeId) {
        store.removeUnitSuccessor(payload.fromSuccessorNodeId, payload.personId);
      } else if (payload.personId) {
        store.sendToPool(payload.personId);
      }
    } catch {
      // ignore
    }
  };

  const pendingBadgeCount = stats.vacantSlots.length + poolPeople.length + tbdPeople.length;

  return (
    <aside
      className={`os-left ${dropActive ? 'drop-active' : ''}`}
      onDragOver={handleDragOverPanel}
      onDragLeave={() => setDropActive(false)}
      onDrop={handleDropOnPanel}
    >
      <div className="os-panel-header">
        <div className="os-panel-tabs">
          <button
            type="button"
            className={leftTab === 'talent' ? 'active' : ''}
            onClick={() => onLeftTabChange('talent')}
          >
            {t(locale, 'left.talentTab')}
            <span className="os-count">{Object.values(workspace.people).filter((p) => p.kind !== 'tbd').length}</span>
          </button>
          <button
            type="button"
            className={leftTab === 'pool' ? 'active' : ''}
            onClick={() => onLeftTabChange('pool')}
          >
            {t(locale, 'left.poolTab')}
            <span className={`os-count ${pendingBadgeCount > 0 ? 'warn' : ''}`}>{pendingBadgeCount}</span>
          </button>
        </div>
        <button
          type="button"
          className="os-icon-btn"
          onClick={onCollapse}
          title={t(locale, 'left.collapse')}
          aria-label={t(locale, 'left.collapse')}
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {leftTab === 'talent' && (
        <div className="os-left-controls">
          <div className="os-search-box">
            <Search size={14} className="os-search-icon" />
            <input
              type="search"
              className="os-input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t(locale, 'left.searchPlaceholder')}
              aria-label={t(locale, 'left.searchPlaceholder')}
            />
          </div>
          <div className="os-chips">
            <button
              type="button"
              className={`os-chip ${filterChip === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilterChip('ALL')}
            >
              {t(locale, 'left.all')}
            </button>
            <button
              type="button"
              className={`os-chip ${filterChip === 'UNASSIGNED' ? 'active' : ''}`}
              onClick={() => setFilterChip('UNASSIGNED')}
            >
              {t(locale, 'left.unassigned')}
            </button>
            <button
              type="button"
              className={`os-chip ${filterChip === 'MOVED' ? 'active' : ''}`}
              onClick={() => setFilterChip('MOVED')}
            >
              {t(locale, 'left.moved')}
            </button>
            <button
              type="button"
              className={`os-chip ${filterChip === 'SUCC' ? 'active' : ''}`}
              onClick={() => setFilterChip('SUCC')}
            >
              {t(locale, 'left.successors')}
            </button>
            {template.ranks.map((rk) => (
              <button
                key={rk.id}
                type="button"
                className={`os-chip ${filterChip === rk.id ? 'active' : ''}`}
                onClick={() => setFilterChip(rk.id)}
              >
                {tl(locale, rk.label)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="os-left-list">
        {leftTab === 'talent' ? (
          allStaff.length === 0 ? (
            <div className="os-empty">{t(locale, 'left.emptyList')}</div>
          ) : (
            allStaff.map((p) => {
              const pl = orgIndex.primaryOf[p.id];
              const unit = pl ? activeScenario.data.nodes[pl.nodeId] : null;
              const isSelected = selection?.kind === 'person' && selection.id === p.id;
              return (
                <div
                  key={p.id}
                  className={`os-person-row ${isSelected ? 'selected' : ''}`}
                  draggable
                  onDragStart={(e) => handleDragStartPerson(e, p.id)}
                  onClick={() => {
                    store.setSelection({ kind: 'person', id: p.id });
                    if (pl) onLocateNode(pl.nodeId);
                  }}
                >
                  <PersonAvatar person={p} size="md" />
                  <div className="os-person-meta">
                    <div className="os-person-name-row">
                      <strong>{p.name}</strong>
                      {p.level && <span className="os-mini-tag">{rankMap[p.level] || p.level}</span>}
                      {diff.changedPersonIds.has(p.id) && <span className="os-mini-tag warn">Δ</span>}
                      {successorSet.has(p.id) && <span className="os-mini-tag good">★</span>}
                    </div>
                    <div className={`os-person-pos ${!unit ? 'unassigned' : ''}`}>
                      {unit ? `${unit.name}${pl?.role ? ` · ${pl.role}` : ''}` : t(locale, 'left.notInChart')}
                    </div>
                  </div>
                </div>
              );
            })
          )
        ) : (
          <>
            <div className="os-list-section-title">
              {t(locale, 'left.vacantSlots')} ({stats.vacantSlots.length})
            </div>
            {stats.vacantSlots.length === 0 ? (
              <div className="os-muted-note">—</div>
            ) : (
              stats.vacantSlots.map((v) => {
                const node = activeScenario.data.nodes[v.nodeId];
                return (
                  <div
                    key={`${v.nodeId}-${v.slotId}`}
                    className="os-vac-row"
                    onClick={() => {
                      store.setSelection({ kind: 'node', id: v.nodeId });
                      onLocateNode(v.nodeId);
                    }}
                    onDragOver={(e) => {
                      if (e.dataTransfer.types.includes('application/x-orgstudio-person')) {
                        e.preventDefault();
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const raw = e.dataTransfer.getData('application/x-orgstudio-person');
                      if (!raw) return;
                      try {
                        const { personId } = JSON.parse(raw);
                        if (personId) store.assignToSlot(v.nodeId, v.slotId, personId, 'move');
                      } catch {
                        // ignore
                      }
                    }}
                  >
                    <strong>{node?.name}</strong>
                    <span>{v.role} · {t(locale, 'canvas.vacant')}</span>
                  </div>
                );
              })
            )}

            <div className="os-list-section-title">
              {t(locale, 'left.poolPeople')} ({poolPeople.length})
            </div>
            {poolPeople.length === 0 ? (
              <div className="os-muted-note">—</div>
            ) : (
              poolPeople.map((p) => (
                <div
                  key={p.id}
                  className={`os-person-row ${selection?.kind === 'person' && selection.id === p.id ? 'selected' : ''}`}
                  draggable
                  onDragStart={(e) => handleDragStartPerson(e, p.id)}
                  onClick={() => store.setSelection({ kind: 'person', id: p.id })}
                >
                  <PersonAvatar person={p} size="md" />
                  <div className="os-person-meta">
                    <div className="os-person-name-row">
                      <strong>{p.name}</strong>
                      {p.level && <span className="os-mini-tag">{rankMap[p.level] || p.level}</span>}
                    </div>
                    <div className="os-person-pos unassigned">
                      {p.title || p.department || t(locale, 'left.notInChart')}
                    </div>
                  </div>
                </div>
              ))
            )}

            <div className="os-list-section-title">
              {t(locale, 'left.tbdSlots')} ({tbdPeople.length})
            </div>
            {tbdPeople.length === 0 ? (
              <div className="os-muted-note">—</div>
            ) : (
              tbdPeople.map((p) => {
                const pl = orgIndex.primaryOf[p.id];
                const unit = pl ? activeScenario.data.nodes[pl.nodeId] : null;
                return (
                  <div
                    key={p.id}
                    className="os-person-row tbd"
                    draggable
                    onDragStart={(e) => handleDragStartPerson(e, p.id)}
                    onClick={() => {
                      store.setSelection({ kind: 'person', id: p.id });
                      if (pl) onLocateNode(pl.nodeId);
                    }}
                  >
                    <PersonAvatar person={p} size="md" />
                    <div className="os-person-meta">
                      <div className="os-person-name-row">
                        <strong>{p.name}</strong>
                      </div>
                      <div className="os-person-pos">
                        {unit ? unit.name : t(locale, 'left.notInChart')}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}
      </div>

      {dropActive && <div className="os-drop-banner">{t(locale, 'left.dropToPool')}</div>}

      <div className="os-left-foot">
        <button type="button" className="os-btn" onClick={onOpenAddPerson}>
          <UserPlus size={14} />
          <span>{t(locale, 'left.addPerson')}</span>
        </button>
        <button type="button" className="os-btn" onClick={() => store.addTbdPerson()}>
          <Plus size={14} />
          <span>{t(locale, 'left.addTbd')}</span>
        </button>
      </div>
    </aside>
  );
};
