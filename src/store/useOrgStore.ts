import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  Locale,
  OrgData,
  OrgNode,
  OrgSlot,
  OrgTemplate,
  OrgWorkspaceState,
  Person,
  Scenario,
  SuccessionReadiness,
} from '../types/org';
import type { ResumeRecordInput } from '../types/resume';
import { BUILTIN_TEMPLATES, getTemplate } from '../templates';
import {
  buildOrgIndex,
  computeOrgStats,
  computeScenarioDiff,
} from '../engine';
import { runDiagnostics } from '../engine/diagnostics';
import * as M from '../engine/mutations';
import { resumeRecordToPerson } from '../engine/resumeImport';
import { detectLocale, t, tl } from '../i18n';

const STORAGE_KEY = 'orgstudio-workspace-v2';
const MAX_HISTORY = 60;

export type ThemeSetting = 'system' | 'light' | 'dark';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastMessage {
  id: number;
  text: string;
  canUndo?: boolean;
  actions?: ToastAction[];
}

export interface Selection {
  kind: 'node' | 'person';
  id: string;
}

function buildInitialWorkspace(template: OrgTemplate, locale: Locale): OrgWorkspaceState {
  const now = Date.now();
  const baseScenario: Scenario = {
    id: 'baseline',
    name: tl(locale, template.sampleData.baselineName),
    locked: true,
    createdAt: now,
    updatedAt: now,
    data: structuredClone(template.sampleData.baseline),
  };
  const propScenario: Scenario = {
    id: 'proposal',
    name: tl(locale, template.sampleData.proposalName),
    locked: false,
    createdAt: now,
    updatedAt: now,
    data: structuredClone(template.sampleData.proposal),
  };
  return {
    schemaVersion: 2,
    templateId: template.id,
    customTemplates: {},
    scenarios: [baseScenario, propScenario],
    activeScenarioId: 'proposal',
    baselineScenarioId: 'baseline',
    people: structuredClone(template.sampleData.people),
    dirtyCount: 0,
  };
}

function loadWorkspace(locale: Locale): OrgWorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as OrgWorkspaceState;
      if (
        parsed &&
        parsed.schemaVersion === 2 &&
        Array.isArray(parsed.scenarios) &&
        parsed.scenarios.length > 0 &&
        parsed.people
      ) {
        return parsed;
      }
    }
  } catch {
    // fallback to default
  }
  return buildInitialWorkspace(BUILTIN_TEMPLATES[0], locale);
}

function getInitialTheme(): ThemeSetting {
  try {
    const saved = localStorage.getItem('orgstudio-color-scheme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'system';
}

function applyColorScheme(theme: ThemeSetting) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = theme === 'system' ? 'light dark' : theme;
  }
}

export function useOrgStore() {
  const [locale, setLocaleState] = useState<Locale>(() => detectLocale());
  const [theme, setThemeState] = useState<ThemeSetting>(() => getInitialTheme());
  const [workspace, setWorkspace] = useState<OrgWorkspaceState>(() =>
    loadWorkspace(detectLocale())
  );
  const [undoStack, setUndoStack] = useState<OrgWorkspaceState[]>([]);
  const [redoStack, setRedoStack] = useState<OrgWorkspaceState[]>([]);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Sync color-scheme meta & cross-tab storage
  useEffect(() => {
    applyColorScheme(theme);
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'orgstudio-color-scheme') {
        const next: ThemeSetting =
          e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system';
        setThemeState(next);
        applyColorScheme(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [theme]);

  const setTheme = useCallback((next: ThemeSetting) => {
    setThemeState(next);
    applyColorScheme(next);
    try {
      if (next === 'system') localStorage.removeItem('orgstudio-color-scheme');
      else localStorage.setItem('orgstudio-color-scheme', next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem('orgstudio-locale', next);
    } catch {
      // ignore
    }
  }, []);

  // Persist workspace automatically
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // ignore quota errors
    }
  }, [workspace]);

  const showToast = useCallback(
    (text: string, opts?: { canUndo?: boolean; actions?: ToastAction[] }) => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      const id = Date.now();
      setToast({ id, text, canUndo: opts?.canUndo, actions: opts?.actions });
      toastTimer.current = window.setTimeout(
        () => setToast((cur) => (cur?.id === id ? null : cur)),
        opts?.actions?.length ? 7500 : 3800
      );
    },
    []
  );

  const dismissToast = useCallback(() => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  const template = useMemo(
    () => getTemplate(workspace.templateId, workspace.customTemplates),
    [workspace.templateId, workspace.customTemplates]
  );

  const activeScenario = useMemo(
    () =>
      workspace.scenarios.find((s) => s.id === workspace.activeScenarioId) ||
      workspace.scenarios[0],
    [workspace.scenarios, workspace.activeScenarioId]
  );

  const baselineScenario = useMemo(
    () =>
      workspace.scenarios.find((s) => s.id === workspace.baselineScenarioId) ||
      workspace.scenarios[0],
    [workspace.scenarios, workspace.baselineScenarioId]
  );

  const orgIndex = useMemo(
    () => buildOrgIndex(activeScenario.data, workspace.people, template),
    [activeScenario.data, workspace.people, template]
  );

  const baseIndex = useMemo(
    () => buildOrgIndex(baselineScenario.data, workspace.people, template),
    [baselineScenario.data, workspace.people, template]
  );

  const stats = useMemo(
    () => computeOrgStats(activeScenario.data, orgIndex, workspace.people, template),
    [activeScenario.data, orgIndex, workspace.people, template]
  );

  const baseStats = useMemo(
    () => computeOrgStats(baselineScenario.data, baseIndex, workspace.people, template),
    [baselineScenario.data, baseIndex, workspace.people, template]
  );

  const diff = useMemo(
    () =>
      computeScenarioDiff(
        baselineScenario.data,
        baseIndex,
        activeScenario.data,
        orgIndex,
        workspace.people
      ),
    [baselineScenario.data, baseIndex, activeScenario.data, orgIndex, workspace.people]
  );

  const diagnostics = useMemo(
    () => runDiagnostics(activeScenario.data, orgIndex, stats, workspace.people, template, locale),
    [activeScenario.data, orgIndex, stats, workspace.people, template, locale]
  );

  // Core undoable mutation helper
  const commit = useCallback(
    (
      updater: (prev: OrgWorkspaceState) => { next: OrgWorkspaceState; forked?: boolean },
      toastText?: string,
      toastOpts?: { canUndo?: boolean; actions?: ToastAction[] }
    ) => {
      setWorkspace((prev) => {
        const { next, forked } = updater(prev);
        if (next === prev) return prev;
        setUndoStack((u) => [...u.slice(-(MAX_HISTORY - 1)), prev]);
        setRedoStack([]);
        if (toastText) {
          const suffix = forked ? t(locale, 'toast.forkedFromBaseline') : '';
          showToast(toastText + suffix, { canUndo: true, ...toastOpts });
        }
        return { ...next, dirtyCount: (next.dirtyCount || 0) + 1 };
      });
    },
    [locale, showToast]
  );

  // Helper that mutates active scenario's OrgData (auto-forking if active scenario is locked baseline)
  const mutateActiveOrg = useCallback(
    (
      fn: (data: OrgData) => OrgData,
      toastText?: string,
      toastOpts?: { canUndo?: boolean; actions?: ToastAction[] }
    ) => {
      commit(
        (prev) => {
          const scIdx = prev.scenarios.findIndex((s) => s.id === prev.activeScenarioId);
          if (scIdx < 0) return { next: prev };
          const curSc = prev.scenarios[scIdx];
          const updatedData = fn(curSc.data);
          if (updatedData === curSc.data) return { next: prev };

          const now = Date.now();
          if (curSc.locked) {
            const forkedId = M.uid('sc');
            const forked: Scenario = {
              id: forkedId,
              name: `${curSc.name} (${new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
              locked: false,
              createdAt: now,
              updatedAt: now,
              data: updatedData,
            };
            return {
              forked: true,
              next: {
                ...prev,
                scenarios: [...prev.scenarios, forked],
                activeScenarioId: forkedId,
              },
            };
          }

          const nextScenarios = prev.scenarios.slice();
          nextScenarios[scIdx] = { ...curSc, updatedAt: now, data: updatedData };
          return {
            next: { ...prev, scenarios: nextScenarios },
          };
        },
        toastText,
        toastOpts
      );
    },
    [commit]
  );

  const undo = useCallback(() => {
    setUndoStack((u) => {
      if (u.length === 0) return u;
      const previous = u[u.length - 1];
      setWorkspace((cur) => {
        setRedoStack((r) => [...r.slice(-(MAX_HISTORY - 1)), cur]);
        return previous;
      });
      return u.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const nextState = r[r.length - 1];
      setWorkspace((cur) => {
        setUndoStack((u) => [...u.slice(-(MAX_HISTORY - 1)), cur]);
        return nextState;
      });
      return r.slice(0, -1);
    });
  }, []);

  // Keyboard shortcuts for Undo/Redo (skip when inside input/textarea/select)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  // --- Scenario Actions ---
  const setActiveScenario = useCallback((id: string) => {
    setWorkspace((prev) => ({ ...prev, activeScenarioId: id }));
    setSelection(null);
  }, []);

  const saveScenarioAs = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      commit(
        (prev) => {
          const cur = prev.scenarios.find((s) => s.id === prev.activeScenarioId) || prev.scenarios[0];
          const now = Date.now();
          const newId = M.uid('sc');
          const copy: Scenario = {
            id: newId,
            name: trimmed,
            locked: false,
            createdAt: now,
            updatedAt: now,
            data: structuredClone(cur.data),
          };
          return {
            next: {
              ...prev,
              scenarios: [...prev.scenarios, copy],
              activeScenarioId: newId,
            },
          };
        },
        t(locale, 'toast.savedScenario', { name: trimmed }),
        { canUndo: false }
      );
    },
    [commit, locale]
  );

  const renameScenario = useCallback(
    (id: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      commit((prev) => ({
        next: {
          ...prev,
          scenarios: prev.scenarios.map((s) => (s.id === id ? { ...s, name: trimmed } : s)),
        },
      }));
    },
    [commit]
  );

  const deleteScenario = useCallback(
    (id: string) => {
      commit((prev) => {
        const target = prev.scenarios.find((s) => s.id === id);
        if (!target || target.locked || prev.scenarios.length <= 1) return { next: prev };
        const remaining = prev.scenarios.filter((s) => s.id !== id);
        return {
          next: {
            ...prev,
            scenarios: remaining,
            activeScenarioId:
              prev.activeScenarioId === id ? remaining[remaining.length - 1].id : prev.activeScenarioId,
          },
        };
      });
    },
    [commit]
  );

  // --- Template Actions ---
  const switchTemplate = useCallback(
    (templateId: string, customTpl?: OrgTemplate) => {
      const tpl = customTpl || getTemplate(templateId, workspace.customTemplates);
      const fresh = buildInitialWorkspace(tpl, locale);
      fresh.customTemplates = {
        ...workspace.customTemplates,
        ...(customTpl ? { [customTpl.id]: customTpl } : {}),
      };
      setUndoStack([]);
      setRedoStack([]);
      setSelection(null);
      setWorkspace(fresh);
    },
    [locale, workspace.customTemplates]
  );

  const resetCurrentTemplate = useCallback(() => {
    switchTemplate(workspace.templateId);
  }, [switchTemplate, workspace.templateId]);

  const restoreBackup = useCallback(
    (raw: unknown) => {
      if (!raw || typeof raw !== 'object') throw new Error('Invalid backup file');
      const obj = raw as Record<string, unknown>;
      const ws = (obj.workspace || obj) as OrgWorkspaceState;
      if (ws.schemaVersion !== 2 || !Array.isArray(ws.scenarios) || !ws.people) {
        throw new Error('Backup format must be OrgStudio v2 workspace JSON.');
      }
      setUndoStack([]);
      setRedoStack([]);
      setSelection(null);
      setWorkspace(ws);
      showToast(t(locale, 'toast.backupRestored'));
    },
    [locale, showToast]
  );

  // --- Org Node Mutations ---
  const addChildUnit = useCallback(
    (parentId: string) => {
      let createdId = '';
      mutateActiveOrg((data) => {
        const res = M.addChildNode(data, parentId, template, locale);
        createdId = res.newNodeId;
        return res.data;
      });
      if (createdId) {
        setSelection({ kind: 'node', id: createdId });
      }
      return createdId;
    },
    [mutateActiveOrg, template, locale]
  );

  const updateUnit = useCallback(
    (nodeId: string, patch: Partial<OrgNode>) => {
      mutateActiveOrg((data) => M.updateNode(data, nodeId, patch));
    },
    [mutateActiveOrg]
  );

  const deleteUnit = useCallback(
    (nodeId: string) => {
      mutateActiveOrg((data) => M.deleteNode(data, nodeId));
      setSelection((sel) => (sel?.kind === 'node' && sel.id === nodeId ? null : sel));
    },
    [mutateActiveOrg]
  );

  const moveUnit = useCallback(
    (srcId: string, tgtId: string, zone: 'into' | 'before' | 'after') => {
      mutateActiveOrg((data) => M.moveNode(data, srcId, tgtId, zone));
    },
    [mutateActiveOrg]
  );

  const mergeUnits = useCallback(
    (srcId: string, tgtId: string) => {
      mutateActiveOrg((data) => M.mergeNodes(data, srcId, tgtId));
      setSelection({ kind: 'node', id: tgtId });
    },
    [mutateActiveOrg]
  );

  const addUnitSlot = useCallback(
    (nodeId: string, role: string) => {
      mutateActiveOrg((data) => M.addSlot(data, nodeId, role));
    },
    [mutateActiveOrg]
  );

  const updateUnitSlot = useCallback(
    (nodeId: string, slotId: string, patch: Partial<OrgSlot>) => {
      mutateActiveOrg((data) => M.updateSlot(data, nodeId, slotId, patch));
    },
    [mutateActiveOrg]
  );

  const deleteUnitSlot = useCallback(
    (nodeId: string, slotId: string) => {
      mutateActiveOrg((data) => M.deleteSlot(data, nodeId, slotId));
    },
    [mutateActiveOrg]
  );

  // --- Assignment Mutations ---
  const assignToSlot = useCallback(
    (
      nodeId: string,
      slotId: string,
      personId: string,
      mode: 'move' | 'concurrent' | 'swap' = 'move'
    ) => {
      const node = activeScenario.data.nodes[nodeId];
      const slot = node?.slots.find((s) => s.id === slotId);
      const person = workspace.people[personId];
      if (!node || !slot || !person) return;

      const snapshotBefore = activeScenario.data;
      const curPrimary = orgIndex.primaryOf[personId];
      const existingIncumbent = slot.personId && !slot.concurrent && slot.personId !== personId ? slot.personId : null;

      const actions: ToastAction[] = [];
      if (mode === 'move' && curPrimary && person.kind !== 'tbd') {
        actions.push({
          label: t(locale, 'toast.switchToConcurrent'),
          onClick: () => {
            mutateActiveOrg(() => M.assignPersonToSlot(snapshotBefore, nodeId, slotId, personId, 'concurrent'));
          },
        });
      }
      if (mode === 'move' && existingIncumbent && curPrimary?.kind === 'slot' && person.kind !== 'tbd') {
        actions.push({
          label: t(locale, 'toast.switchToSwap'),
          onClick: () => {
            mutateActiveOrg(() => M.assignPersonToSlot(snapshotBefore, nodeId, slotId, personId, 'swap'));
          },
        });
      }

      mutateActiveOrg(
        (data) => M.assignPersonToSlot(data, nodeId, slotId, personId, mode),
        t(locale, 'toast.assigned', { person: person.name, unit: node.name, role: slot.role }),
        { actions }
      );
    },
    [activeScenario.data.nodes, workspace.people, orgIndex.primaryOf, locale, mutateActiveOrg, undo]
  );

  const assignAsMember = useCallback(
    (nodeId: string, personId: string, role = '', concurrent = false) => {
      const node = activeScenario.data.nodes[nodeId];
      const person = workspace.people[personId];
      if (!node || !person) return;
      const snapshotBefore = activeScenario.data;
      const curPrimary = orgIndex.primaryOf[personId];
      const actions: ToastAction[] = [];
      if (!concurrent && curPrimary && curPrimary.nodeId !== nodeId && person.kind !== 'tbd') {
        actions.push({
          label: t(locale, 'toast.switchToPartTime'),
          onClick: () => {
            mutateActiveOrg(() => M.assignPersonAsMember(snapshotBefore, nodeId, personId, role, true));
          },
        });
      }
      mutateActiveOrg(
        (data) => M.assignPersonAsMember(data, nodeId, personId, role, concurrent),
        t(locale, 'toast.joined', { person: person.name, unit: node.name }),
        { actions }
      );
    },
    [activeScenario.data.nodes, workspace.people, orgIndex.primaryOf, locale, mutateActiveOrg, undo]
  );

  const sendToPool = useCallback(
    (personId: string) => {
      const person = workspace.people[personId];
      mutateActiveOrg(
        (data) => M.movePersonToPool(data, personId),
        person ? t(locale, 'toast.movedToPool', { person: person.name }) : undefined
      );
    },
    [workspace.people, locale, mutateActiveOrg]
  );

  const addUnitSuccessor = useCallback(
    (nodeId: string, personId: string, readiness: SuccessionReadiness = 'mid') => {
      mutateActiveOrg((data) => M.addSuccessor(data, nodeId, personId, readiness));
    },
    [mutateActiveOrg]
  );

  const removeUnitSuccessor = useCallback(
    (nodeId: string, personId: string) => {
      mutateActiveOrg((data) => M.removeSuccessor(data, nodeId, personId));
    },
    [mutateActiveOrg]
  );

  const setUnitSuccessorReadiness = useCallback(
    (nodeId: string, personId: string, readiness: SuccessionReadiness) => {
      mutateActiveOrg((data) => M.updateSuccessorReadiness(data, nodeId, personId, readiness));
    },
    [mutateActiveOrg]
  );

  const fillTbd = useCallback(
    (tbdId: string, personId: string) => {
      mutateActiveOrg((data) => M.fillTbdWithPerson(data, tbdId, personId));
    },
    [mutateActiveOrg]
  );

  // --- Person CRUD (real-time synced across Org Canvas + Talent Directory) ---
  const upsertPerson = useCallback(
    (person: Person, addToPoolIfNew = true) => {
      commit((prev) => {
        const isNew = !prev.people[person.id];
        const nextPeople = { ...prev.people, [person.id]: person };
        if (!isNew || !addToPoolIfNew) {
          return { next: { ...prev, people: nextPeople } };
        }
        const scIdx = prev.scenarios.findIndex((s) => s.id === prev.activeScenarioId);
        if (scIdx < 0) return { next: { ...prev, people: nextPeople } };
        const curSc = prev.scenarios[scIdx];
        const nextData = structuredClone(curSc.data);
        if (!nextData.pool.includes(person.id)) nextData.pool.push(person.id);
        const now = Date.now();
        if (curSc.locked) {
          const forkedId = M.uid('sc');
          const forked: Scenario = {
            id: forkedId,
            name: `${curSc.name} (${new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
            locked: false,
            createdAt: now,
            updatedAt: now,
            data: nextData,
          };
          return {
            forked: true,
            next: {
              ...prev,
              people: nextPeople,
              scenarios: [...prev.scenarios, forked],
              activeScenarioId: forkedId,
            },
          };
        }
        const nextScenarios = prev.scenarios.slice();
        nextScenarios[scIdx] = { ...curSc, updatedAt: now, data: nextData };
        return {
          next: { ...prev, people: nextPeople, scenarios: nextScenarios },
        };
      });
    },
    [commit]
  );

  const addTbdPerson = useCallback(() => {
    const p = M.createEmptyPerson(
      template,
      'tbd',
      locale === 'zh' ? '待定岗位（拟增）' : locale === 'ja' ? '未定ポスト（増員予定）' : 'TBD Position (Planned)'
    );
    upsertPerson(p, true);
    setSelection({ kind: 'person', id: p.id });
    return p;
  }, [template, locale, upsertPerson]);

  const deletePerson = useCallback(
    (personId: string) => {
      commit((prev) => {
        if (!prev.people[personId]) return { next: prev };
        const nextPeople = { ...prev.people };
        delete nextPeople[personId];
        const nextScenarios = prev.scenarios.map((sc) => {
          const d = structuredClone(sc.data);
          M.removeAllPlacements(d, personId);
          return { ...sc, data: d };
        });
        return { next: { ...prev, people: nextPeople, scenarios: nextScenarios } };
      });
      setSelection((sel) => (sel?.kind === 'person' && sel.id === personId ? null : sel));
    },
    [commit]
  );

  const importResumes = useCallback(
    (records: ResumeRecordInput[]) => {
      if (!records.length) return 0;
      const newPeople = records.map((r) => resumeRecordToPerson(r, template));
      commit(
        (prev) => {
          const nextPeople = { ...prev.people };
          for (const p of newPeople) nextPeople[p.id] = p;
          const scIdx = prev.scenarios.findIndex((s) => s.id === prev.activeScenarioId);
          const curSc = prev.scenarios[scIdx] || prev.scenarios[0];
          const nextData = structuredClone(curSc.data);
          for (const p of newPeople) {
            if (!nextData.pool.includes(p.id)) nextData.pool.push(p.id);
          }
          const now = Date.now();
          if (curSc.locked) {
            const forkedId = M.uid('sc');
            const forked: Scenario = {
              id: forkedId,
              name: `${curSc.name} (+Import)`,
              locked: false,
              createdAt: now,
              updatedAt: now,
              data: nextData,
            };
            return {
              forked: true,
              next: {
                ...prev,
                people: nextPeople,
                scenarios: [...prev.scenarios, forked],
                activeScenarioId: forkedId,
              },
            };
          }
          const nextScenarios = prev.scenarios.slice();
          nextScenarios[scIdx] = { ...curSc, updatedAt: now, data: nextData };
          return {
            next: { ...prev, people: nextPeople, scenarios: nextScenarios },
          };
        },
        t(locale, 'import.importSuccess', { count: newPeople.length })
      );
      return newPeople.length;
    },
    [template, commit, locale]
  );

  return {
    locale,
    setLocale,
    theme,
    setTheme,
    workspace,
    template,
    activeScenario,
    baselineScenario,
    orgIndex,
    baseIndex,
    stats,
    baseStats,
    diff,
    diagnostics,
    selection,
    setSelection,
    toast,
    showToast,
    dismissToast,
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    undo,
    redo,
    setActiveScenario,
    saveScenarioAs,
    renameScenario,
    deleteScenario,
    switchTemplate,
    resetCurrentTemplate,
    restoreBackup,
    addChildUnit,
    updateUnit,
    deleteUnit,
    moveUnit,
    mergeUnits,
    addUnitSlot,
    updateUnitSlot,
    deleteUnitSlot,
    assignToSlot,
    assignAsMember,
    sendToPool,
    addUnitSuccessor,
    removeUnitSuccessor,
    setUnitSuccessorReadiness,
    fillTbd,
    upsertPerson,
    addTbdPerson,
    deletePerson,
    importResumes,
  };
}

export type OrgStore = ReturnType<typeof useOrgStore>;
