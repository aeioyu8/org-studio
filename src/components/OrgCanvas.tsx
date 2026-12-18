import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Scan,
  X,
} from 'lucide-react';
import type { OrgStore } from '../store/useOrgStore';
import { computeLayout } from '../engine/layout';
import { t, tl } from '../i18n';
import { PersonAvatar } from './LeftPanel';
import { ModalDialog } from './ModalDialog';

interface OrgCanvasProps {
  store: OrgStore;
  searchQuery: string;
  compareBaseline: boolean;
  onCompareBaselineChange: (val: boolean) => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  leftHidden: boolean;
  rightHidden: boolean;
  onShowLeft: () => void;
  onShowRight: () => void;
  focusNodeSignal: { nodeId: string; seq: number } | null;
}

export const OrgCanvas: React.FC<OrgCanvasProps> = ({
  store,
  searchQuery,
  compareBaseline,
  onCompareBaselineChange,
  focusMode,
  onToggleFocusMode,
  leftHidden,
  rightHidden,
  onShowLeft,
  onShowRight,
  focusNodeSignal,
}) => {
  const { locale, activeScenario, workspace, template, orgIndex, baseIndex, diff, selection } = store;
  const stageRef = useRef<HTMLDivElement>(null);

  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [maxDepth, setMaxDepth] = useState<number>(-1);
  const [showPhoto, setShowPhoto] = useState(true);
  const [showMembers, setShowMembers] = useState(true);
  const [showSuccessors, setShowSuccessors] = useState(true);
  const [changesOnly, setChangesOnly] = useState(false);

  const [cam, setCam] = useState({ x: 40, y: 30, k: 0.92 });
  const panRef = useRef<{ startX: number; startY: number; cx: number; cy: number; moved: boolean } | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  // Drag hover feedback
  const [dragHover, setDragHover] = useState<{
    nodeId: string;
    zone: 'into' | 'merge' | 'slot' | 'succ' | 'mem';
    slotId?: string;
  } | null>(null);
  const [mergeConfirm, setMergeConfirm] = useState<{ srcId: string; tgtId: string } | null>(null);

  const levelMap = useMemo(
    () => Object.fromEntries(template.levels.map((l) => [l.id, l])),
    [template.levels]
  );

  const layout = useMemo(
    () =>
      computeLayout(activeScenario.data, template, {
        collapsed,
        maxDepth,
        showMembers,
        showSuccessors,
      }),
    [activeScenario.data, template, collapsed, maxDepth, showMembers, showSuccessors]
  );

  // Search hit nodes
  const searchHitNodeIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const hits = new Set<string>();
    if (!q) return hits;
    for (const [id, node] of Object.entries(activeScenario.data.nodes)) {
      const matchUnit = node.name.toLowerCase().includes(q) || (node.notes || '').toLowerCase().includes(q);
      const matchPeople = [
        ...node.slots.map((s) => s.personId),
        ...node.members.map((m) => m.personId),
      ].some((pid) => {
        if (!pid) return false;
        const p = workspace.people[pid];
        return p && (p.name.toLowerCase().includes(q) || (p.englishName || '').toLowerCase().includes(q));
      });
      if (matchUnit || matchPeople) hits.add(id);
    }
    return hits;
  }, [searchQuery, activeScenario.data.nodes, workspace.people]);

  const fitScreen = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const scaleX = (rect.width - 48) / Math.max(layout.width, 320);
    const scaleY = (rect.height - 96) / Math.max(layout.height, 260);
    const k = Math.max(0.35, Math.min(1.05, Math.min(scaleX, scaleY)));
    const x = (rect.width - layout.width * k) / 2;
    const y = Math.max(20, (rect.height - layout.height * k) / 2 - 16);
    setCam({ x, y, k });
  }, [layout.width, layout.height]);

  // Fit on template/scenario change
  useEffect(() => {
    const id = window.setTimeout(fitScreen, 30);
    return () => window.clearTimeout(id);
  }, [template.id, activeScenario.id]);

  // Jump to focused node when requested from left/right panel
  useEffect(() => {
    if (!focusNodeSignal) return;
    const box = layout.boxes[focusNodeSignal.nodeId];
    const stage = stageRef.current;
    if (!box || !stage) return;
    const rect = stage.getBoundingClientRect();
    const k = Math.max(cam.k, 0.85);
    const x = rect.width / 2 - (box.x + box.w / 2) * k;
    const y = rect.height / 2 - (box.y + box.h / 2) * k;
    setCam({ x, y, k });
  }, [focusNodeSignal]);

  // Panning handlers (background only — never hijacks buttons/inputs/draggable items)
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('.os-card, .os-canvas-toolbar, .os-edge-btn, button, input, select')) {
      return;
    }
    panRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      cx: cam.x,
      cy: cam.y,
      moved: false,
    };
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = panRef.current;
    if (!p) return;
    const dx = e.clientX - p.startX;
    const dy = e.clientY - p.startY;
    if (Math.abs(dx) + Math.abs(dy) > 3) p.moved = true;
    setCam((c) => ({ ...c, x: p.cx + dx, y: p.cy + dy }));
  };

  const handleStagePointerUp = () => {
    const p = panRef.current;
    panRef.current = null;
    setIsPanning(false);
    if (p && !p.moved) {
      store.setSelection(null);
    }
  };

  const zoomAt = useCallback((nextK: number, clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const clampedK = Math.max(0.25, Math.min(2.0, nextK));
    setCam((c) => {
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      const wx = (mx - c.x) / c.k;
      const wy = (my - c.y) / c.k;
      return {
        k: clampedK,
        x: mx - wx * clampedK,
        y: my - wy * clampedK,
      };
    });
  }, []);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.shiftKey) {
      setCam((c) => ({ ...c, x: c.x - (e.deltaX || e.deltaY) }));
      return;
    }
    const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.008 : 0.0014));
    zoomAt(cam.k * factor, e.clientX, e.clientY);
  };

  // Drag-and-drop handlers on cards
  const handleNodeDragStart = (e: React.DragEvent, nodeId: string) => {
    if (nodeId === activeScenario.data.rootId) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('application/x-orgstudio-node', JSON.stringify({ nodeId }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handlePersonDragStart = (
    e: React.DragEvent,
    personId: string,
    extra?: { fromSuccessorNodeId?: string }
  ) => {
    e.stopPropagation();
    e.dataTransfer.setData(
      'application/x-orgstudio-person',
      JSON.stringify({ personId, ...extra })
    );
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleCardDragOver = (e: React.DragEvent, nodeId: string) => {
    if (e.dataTransfer.types.includes('application/x-orgstudio-node')) {
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const zone =
        nodeId === activeScenario.data.rootId || relX < 0.65 ? 'into' : 'merge';
      setDragHover({ nodeId, zone });
    } else if (e.dataTransfer.types.includes('application/x-orgstudio-person')) {
      e.preventDefault();
      setDragHover({ nodeId, zone: 'mem' });
    }
  };

  const handleCardDrop = (e: React.DragEvent, tgtNodeId: string) => {
    e.preventDefault();
    const curHover = dragHover;
    setDragHover(null);

    const nodeRaw = e.dataTransfer.getData('application/x-orgstudio-node');
    if (nodeRaw) {
      try {
        const { nodeId: srcId } = JSON.parse(nodeRaw);
        if (!srcId || srcId === tgtNodeId) return;
        if (curHover?.zone === 'merge' && tgtNodeId !== activeScenario.data.rootId) {
          setMergeConfirm({ srcId, tgtId: tgtNodeId });
        } else {
          store.moveUnit(srcId, tgtNodeId, 'into');
        }
      } catch {
        // ignore
      }
      return;
    }

    const personRaw = e.dataTransfer.getData('application/x-orgstudio-person');
    if (personRaw) {
      try {
        const { personId, fromSuccessorNodeId } = JSON.parse(personRaw);
        if (!personId) return;
        if (fromSuccessorNodeId) return;
        store.assignAsMember(tgtNodeId, personId);
      } catch {
        // ignore
      }
    }
  };

  const handleSlotDrop = (e: React.DragEvent, nodeId: string, slotId: string) => {
    const personRaw = e.dataTransfer.getData('application/x-orgstudio-person');
    if (!personRaw) return;
    e.preventDefault();
    e.stopPropagation();
    setDragHover(null);
    try {
      const { personId, fromSuccessorNodeId } = JSON.parse(personRaw);
      if (!personId || fromSuccessorNodeId) return;
      store.assignToSlot(nodeId, slotId, personId, 'move');
    } catch {
      // ignore
    }
  };

  const handleSuccDrop = (e: React.DragEvent, nodeId: string) => {
    const personRaw = e.dataTransfer.getData('application/x-orgstudio-person');
    if (!personRaw) return;
    e.preventDefault();
    e.stopPropagation();
    setDragHover(null);
    try {
      const { personId, fromSuccessorNodeId } = JSON.parse(personRaw);
      if (!personId) return;
      const p = workspace.people[personId];
      if (!p || p.kind === 'tbd') return;
      if (fromSuccessorNodeId && fromSuccessorNodeId !== nodeId) {
        store.removeUnitSuccessor(fromSuccessorNodeId, personId);
      }
      store.addUnitSuccessor(nodeId, personId, 'mid');
    } catch {
      // ignore
    }
  };

  return (
    <div
      ref={stageRef}
      className={`os-stage ${isPanning ? 'panning' : ''}`}
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
      onWheel={handleWheel}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragHover(null);
      }}
    >
      {leftHidden && (
        <button type="button" className="os-edge-btn left" onClick={onShowLeft}>
          {t(locale, 'left.expand')}
        </button>
      )}
      {rightHidden && (
        <button type="button" className="os-edge-btn right" onClick={onShowRight}>
          {t(locale, 'right.expand')}
        </button>
      )}

      <div
        className="os-world"
        style={{
          transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.k})`,
          width: layout.width,
          height: layout.height,
        }}
      >
        <svg className="os-links" width={layout.width} height={layout.height}>
          {layout.edges.map((edge) => {
            const active =
              selection?.kind === 'node' &&
              (selection.id === edge.from || selection.id === edge.to);
            return (
              <path
                key={`${edge.from}-${edge.to}`}
                d={edge.d}
                className={active ? 'active' : ''}
              />
            );
          })}
        </svg>

        {Object.values(layout.boxes).map((box) => {
          const node = activeScenario.data.nodes[box.id];
          if (!node) return null;
          const level = levelMap[node.levelId];
          const color = level?.color || template.accentColor;
          const hc = orgIndex.headcount[node.id] || 0;
          const baseHc = baseIndex.headcount[node.id];
          const hcDelta = compareBaseline && baseHc != null ? hc - baseHc : 0;
          const isSelected = selection?.kind === 'node' && selection.id === node.id;
          const isHit = searchHitNodeIds.has(node.id);
          const isChanged = diff.changedNodeIds.has(node.id);
          const isDimmed = compareBaseline && changesOnly && !isChanged && node.id !== activeScenario.data.rootId;
          const hoverZone = dragHover?.nodeId === node.id ? dragHover.zone : null;

          return (
            <div
              key={node.id}
              className={[
                'os-card',
                isSelected ? 'selected' : '',
                isHit ? 'search-hit' : '',
                isDimmed ? 'dimmed' : '',
                node.isNew ? 'is-new' : '',
                hoverZone === 'into' ? 'drop-into' : '',
                hoverZone === 'merge' ? 'drop-merge' : '',
                hoverZone === 'mem' ? 'drop-mem' : '',
              ].join(' ')}
              style={{
                left: box.x,
                top: box.y,
                width: box.w,
                ['--unit-color' as string]: color,
              }}
              draggable={node.id !== activeScenario.data.rootId}
              onDragStart={(e) => handleNodeDragStart(e, node.id)}
              onDragOver={(e) => handleCardDragOver(e, node.id)}
              onDrop={(e) => handleCardDrop(e, node.id)}
              onClick={(e) => {
                e.stopPropagation();
                store.setSelection({ kind: 'node', id: node.id });
              }}
            >
              {hoverZone === 'into' && (
                <div className="os-drop-tag into">{t(locale, 'canvas.dropInto')}</div>
              )}
              {hoverZone === 'merge' && (
                <div className="os-drop-tag merge">{t(locale, 'canvas.dropMerge')}</div>
              )}

              <div className="os-card-hover-actions">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    store.addChildUnit(node.id);
                  }}
                >
                  {t(locale, 'canvas.addChild')}
                </button>
              </div>

              <div className="os-card-head">
                <span className="os-level-badge">
                  {level ? tl(locale, level.shortLabel) : node.levelId}
                </span>
                <span className="os-card-name" title={node.name}>
                  {node.name}
                </span>
                {node.isNew && <span className="os-new-badge">{t(locale, 'canvas.newUnit')}</span>}
                <span className="os-card-hc">
                  <strong>{hc}</strong>
                  {hcDelta !== 0 && (
                    <em className={hcDelta > 0 ? 'up' : 'dn'}>
                      {hcDelta > 0 ? `+${hcDelta}` : hcDelta}
                    </em>
                  )}
                </span>
              </div>

              {level?.showBudget && node.budget != null && node.budget > 0 && (
                <div className={`os-budget-row ${hc > node.budget ? 'over' : hc < node.budget ? 'under' : 'ok'}`}>
                  <span>
                    {tl(locale, template.rules.budgetLabel)}: <b>{hc}</b> / {node.budget}
                  </span>
                  <div className="os-budget-bar">
                    <i style={{ width: `${Math.min(100, (hc / Math.max(node.budget, 1)) * 100)}%` }} />
                  </div>
                </div>
              )}

              {node.slots.length > 0 && (
                <div className="os-slots">
                  {node.slots.map((slot) => {
                    const p = slot.personId ? workspace.people[slot.personId] : null;
                    const slotHovered =
                      dragHover?.nodeId === node.id &&
                      dragHover.zone === 'slot' &&
                      dragHover.slotId === slot.id;
                    return (
                      <div
                        key={slot.id}
                        className={[
                          'os-slot',
                          !p ? 'vacant' : '',
                          slot.concurrent ? 'concurrent' : '',
                          slotHovered ? 'drop-active' : '',
                          p && selection?.kind === 'person' && selection.id === p.id ? 'person-selected' : '',
                        ].join(' ')}
                        draggable={!!p}
                        onDragStart={(e) => p && handlePersonDragStart(e, p.id)}
                        onDragOver={(e) => {
                          if (e.dataTransfer.types.includes('application/x-orgstudio-person')) {
                            e.preventDefault();
                            e.stopPropagation();
                            setDragHover({ nodeId: node.id, zone: 'slot', slotId: slot.id });
                          }
                        }}
                        onDrop={(e) => handleSlotDrop(e, node.id, slot.id)}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (p) store.setSelection({ kind: 'person', id: p.id });
                          else store.setSelection({ kind: 'node', id: node.id });
                        }}
                      >
                        {showPhoto && p ? (
                          <PersonAvatar person={p} size="sm" />
                        ) : !p ? (
                          <span className="os-avatar os-avatar-sm vac">!</span>
                        ) : null}
                        <span className="os-slot-role">{slot.role}</span>
                        <span className={`os-slot-person ${!p ? 'vac' : ''}`}>
                          {p ? p.name : t(locale, 'canvas.vacant')}
                        </span>
                        {slot.concurrent && (
                          <span className="os-con-tag">{t(locale, 'canvas.concurrent')}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {node.members.length > 0 &&
                (showMembers ? (
                  <div className="os-members">
                    {node.members.map((m) => {
                      const p = workspace.people[m.personId];
                      if (!p) return null;
                      return (
                        <span
                          key={`${m.personId}-${m.concurrent ? 'c' : 'p'}`}
                          className={[
                            'os-member-chip',
                            p.kind === 'tbd' ? 'tbd' : '',
                            m.concurrent ? 'concurrent' : '',
                            selection?.kind === 'person' && selection.id === p.id ? 'selected' : '',
                          ].join(' ')}
                          draggable
                          onDragStart={(e) => handlePersonDragStart(e, p.id)}
                          onDragOver={(e) => {
                            if (p.kind === 'tbd' && e.dataTransfer.types.includes('application/x-orgstudio-person')) {
                              e.preventDefault();
                              e.stopPropagation();
                            }
                          }}
                          onDrop={(e) => {
                            if (p.kind !== 'tbd') return;
                            e.preventDefault();
                            e.stopPropagation();
                            const raw = e.dataTransfer.getData('application/x-orgstudio-person');
                            if (!raw) return;
                            try {
                              const { personId } = JSON.parse(raw);
                              if (personId && personId !== p.id) store.fillTbd(p.id, personId);
                            } catch {
                              // ignore
                            }
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            store.setSelection({ kind: 'person', id: p.id });
                          }}
                        >
                          {showPhoto && <PersonAvatar person={p} size="sm" />}
                          <span>{p.name}</span>
                          {m.concurrent && <em>{t(locale, 'canvas.concurrent')}</em>}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <div className="os-member-summary">
                    +{node.members.length} {t(locale, 'canvas.membersCount')}
                  </div>
                ))}

              {node.extraHeadcount != null && node.extraHeadcount > 0 && (
                <div className="os-extra-hc">
                  +{node.extraHeadcount} {t(locale, 'canvas.extraCount')}
                </div>
              )}

              {showSuccessors && level?.allowSuccessors && (
                <div
                  className={`os-succ-zone ${dragHover?.nodeId === node.id && dragHover.zone === 'succ' ? 'drop-active' : ''}`}
                  onDragOver={(e) => {
                    if (e.dataTransfer.types.includes('application/x-orgstudio-person')) {
                      e.preventDefault();
                      e.stopPropagation();
                      setDragHover({ nodeId: node.id, zone: 'succ' });
                    }
                  }}
                  onDrop={(e) => handleSuccDrop(e, node.id)}
                >
                  <span className="os-succ-label">{t(locale, 'canvas.successorLabel')}</span>
                  {node.successors.length === 0 ? (
                    <span className="os-succ-empty">{t(locale, 'canvas.dropSuccessor')}</span>
                  ) : (
                    node.successors.map((sc) => {
                      const sp = workspace.people[sc.personId];
                      if (!sp) return null;
                      return (
                        <span
                          key={sc.personId}
                          className={`os-succ-chip rd-${sc.readiness}`}
                          draggable
                          onDragStart={(e) =>
                            handlePersonDragStart(e, sc.personId, { fromSuccessorNodeId: node.id })
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            store.setSelection({ kind: 'person', id: sp.id });
                          }}
                        >
                          {sp.name}
                          <button
                            type="button"
                            className="os-succ-rm"
                            aria-label="Remove successor"
                            onClick={(e) => {
                              e.stopPropagation();
                              store.removeUnitSuccessor(node.id, sc.personId);
                            }}
                          >
                            <X size={10} />
                          </button>
                        </span>
                      );
                    })
                  )}
                </div>
              )}

              {node.children.length > 0 && (
                <button
                  type="button"
                  className="os-collapse-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCollapsed((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
                  }}
                >
                  {collapsed[node.id] ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
                  <span>
                    {collapsed[node.id]
                      ? `${t(locale, 'canvas.expandKids')} (${node.children.length})`
                      : `${t(locale, 'canvas.collapseKids')} (${node.children.length})`}
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="os-canvas-tip">{t(locale, 'canvas.helpTip')}</div>

      <div className="os-canvas-toolbar">
        <select
          className="os-select compact"
          value={maxDepth}
          onChange={(e) => setMaxDepth(Number(e.target.value))}
          aria-label={t(locale, 'canvas.levelAll')}
        >
          <option value={-1}>{t(locale, 'canvas.levelAll')}</option>
          {template.levels.slice(1).map((lv, i) => (
            <option key={lv.id} value={i + 1}>
              {tl(locale, lv.label)}
            </option>
          ))}
        </select>

        <label className="os-toggle">
          <input type="checkbox" checked={showPhoto} onChange={(e) => setShowPhoto(e.target.checked)} />
          <span>{t(locale, 'canvas.showPhoto')}</span>
        </label>
        <label className="os-toggle">
          <input type="checkbox" checked={showMembers} onChange={(e) => setShowMembers(e.target.checked)} />
          <span>{t(locale, 'canvas.showMembers')}</span>
        </label>
        <label className="os-toggle">
          <input type="checkbox" checked={showSuccessors} onChange={(e) => setShowSuccessors(e.target.checked)} />
          <span>{t(locale, 'canvas.showSuccessors')}</span>
        </label>
        <label className="os-toggle">
          <input
            type="checkbox"
            checked={compareBaseline}
            onChange={(e) => onCompareBaselineChange(e.target.checked)}
          />
          <span>{t(locale, 'canvas.compareBaseline')}</span>
        </label>
        {compareBaseline && (
          <label className="os-toggle">
            <input type="checkbox" checked={changesOnly} onChange={(e) => setChangesOnly(e.target.checked)} />
            <span>{t(locale, 'canvas.changesOnly')}</span>
          </label>
        )}

        <span className="os-sep" />

        <button
          type="button"
          className="os-icon-btn"
          onClick={() => setCam((c) => ({ ...c, k: Math.max(0.25, c.k - 0.12) }))}
          aria-label="Zoom out"
        >
          <Minus size={14} />
        </button>
        <span className="os-zoom-val">{Math.round(cam.k * 100)}%</span>
        <button
          type="button"
          className="os-icon-btn"
          onClick={() => setCam((c) => ({ ...c, k: Math.min(2, c.k + 0.12) }))}
          aria-label="Zoom in"
        >
          <Plus size={14} />
        </button>
        <button type="button" className="os-btn compact" onClick={fitScreen}>
          <Scan size={14} />
          <span>{t(locale, 'canvas.fit')}</span>
        </button>
        <button
          type="button"
          className={`os-btn compact ${focusMode ? 'active' : ''}`}
          onClick={onToggleFocusMode}
        >
          {focusMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          <span>{t(locale, 'canvas.focus')}</span>
        </button>
      </div>

      <ModalDialog
        open={mergeConfirm !== null}
        title={t(locale, 'right.mergeConfirmTitle')}
        onClose={() => setMergeConfirm(null)}
        width="sm"
        footer={
          <>
            <button type="button" className="os-btn" onClick={() => setMergeConfirm(null)}>
              {t(locale, 'common.cancel')}
            </button>
            <button
              type="button"
              className="os-btn primary"
              onClick={() => {
                if (mergeConfirm) store.mergeUnits(mergeConfirm.srcId, mergeConfirm.tgtId);
                setMergeConfirm(null);
              }}
            >
              {t(locale, 'common.confirm')}
            </button>
          </>
        }
      >
        {mergeConfirm && (
          <p>
            {t(locale, 'right.mergeConfirmBody', {
              src: activeScenario.data.nodes[mergeConfirm.srcId]?.name || '',
              tgt: activeScenario.data.nodes[mergeConfirm.tgtId]?.name || '',
            })}
          </p>
        )}
      </ModalDialog>
    </div>
  );
};
