import React, { useRef, useState } from 'react';
import {
  Building2,
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  FolderUp,
  Layers,
  Moon,
  Monitor,
  Printer,
  Redo2,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  Undo2,
  Upload,
  Users,
} from 'lucide-react';
import type { OrgStore, ThemeSetting } from '../store/useOrgStore';
import type { Locale } from '../types/org';
import { t, tl } from '../i18n';
import {
  buildProposalHtml,
  exportChangesCsv,
  exportDirectoryCsv,
  exportStandardJson,
  triggerDownload,
} from '../engine/export';
import { ModalDialog } from './ModalDialog';

interface TopBarProps {
  store: OrgStore;
  activeTab: 'org' | 'talent';
  onTabChange: (tab: 'org' | 'talent') => void;
  onOpenTemplates: () => void;
  onOpenImport: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  store,
  activeTab,
  onTabChange,
  onOpenTemplates,
  onOpenImport,
}) => {
  const { locale, setLocale, theme, setTheme, template, activeScenario, workspace } = store;
  const [menuOpen, setMenuOpen] = useState(false);
  const [scenarioModal, setScenarioModal] = useState<'saveAs' | 'rename' | null>(null);
  const [scenarioNameInput, setScenarioNameInput] = useState('');
  const backupInputRef = useRef<HTMLInputElement>(null);

  const cycleTheme = () => {
    const order: ThemeSetting[] = ['system', 'light', 'dark'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  };

  const today = () => new Date().toISOString().slice(0, 10);

  const handleExportProposal = () => {
    setMenuOpen(false);
    const html = buildProposalHtml(
      activeScenario,
      store.stats,
      store.baseStats,
      store.diff,
      store.diagnostics,
      workspace.people,
      store.orgIndex,
      template,
      locale
    );
    const w = window.open('', '_blank');
    if (w && w.document) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    } else {
      triggerDownload(`orgstudio-proposal-${today()}.html`, html, 'text/html;charset=utf-8');
    }
  };

  const handleExportChangesCsv = () => {
    setMenuOpen(false);
    const csv = exportChangesCsv(store.diff, locale);
    triggerDownload(`orgstudio-changes-${today()}.csv`, csv, 'text/csv;charset=utf-8');
    store.showToast(t(locale, 'toast.copied'));
  };

  const handleExportDirectoryCsv = () => {
    setMenuOpen(false);
    const csv = exportDirectoryCsv(workspace.people, activeScenario.data, store.orgIndex, template, locale);
    triggerDownload(`orgstudio-talent-${today()}.csv`, csv, 'text/csv;charset=utf-8');
    store.showToast(t(locale, 'toast.copied'));
  };

  const handleExportBackup = () => {
    setMenuOpen(false);
    const json = JSON.stringify(
      { exportedAt: new Date().toISOString(), workspace },
      null,
      2
    );
    triggerDownload(`orgstudio-backup-${template.id}-${today()}.json`, json, 'application/json');
    store.showToast(t(locale, 'toast.copied'));
  };

  const handleExportStandard = () => {
    setMenuOpen(false);
    const json = exportStandardJson(workspace, activeScenario, store.orgIndex, template);
    triggerDownload(`orgstudio-standard-${today()}.json`, json, 'application/json');
    store.showToast(t(locale, 'toast.copied'));
  };

  const handleBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      store.restoreBackup(JSON.parse(text.replace(/^\uFEFF/, '')));
    } catch (err) {
      store.showToast(err instanceof Error ? err.message : 'Invalid backup JSON');
    }
  };

  const openSaveAs = () => {
    setMenuOpen(false);
    setScenarioNameInput(`${activeScenario.name} Copy`);
    setScenarioModal('saveAs');
  };

  const openRename = () => {
    setMenuOpen(false);
    setScenarioNameInput(activeScenario.name);
    setScenarioModal('rename');
  };

  const submitScenarioModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scenarioNameInput.trim()) return;
    if (scenarioModal === 'saveAs') store.saveScenarioAs(scenarioNameInput);
    else if (scenarioModal === 'rename') store.renameScenario(activeScenario.id, scenarioNameInput);
    setScenarioModal(null);
  };

  return (
    <header className="os-topbar">
      <div className="os-brand">
        <div className="os-logo" style={{ background: template.accentColor }}>
          {template.icon}
        </div>
        <div className="os-brand-text">
          <strong>{t(locale, 'app.name')}</strong>
          <small>{tl(locale, template.name)}</small>
        </div>
      </div>

      <nav className="os-segmented" aria-label="Main views">
        <button
          type="button"
          className={activeTab === 'org' ? 'active' : ''}
          onClick={() => onTabChange('org')}
        >
          <Building2 size={15} />
          <span>{t(locale, 'app.orgTab')}</span>
        </button>
        <button
          type="button"
          className={activeTab === 'talent' ? 'active' : ''}
          onClick={() => onTabChange('talent')}
        >
          <Users size={15} />
          <span>{t(locale, 'app.talentTab')}</span>
        </button>
      </nav>

      <button type="button" className="os-btn" onClick={onOpenTemplates}>
        <Layers size={15} />
        <span>{t(locale, 'app.templateBtn')}</span>
      </button>

      <div className="os-spacer" />

      <div className="os-scenario-group">
        <label htmlFor="os-scenario-select">{t(locale, 'app.scenarioLabel')}</label>
        <select
          id="os-scenario-select"
          className="os-select"
          value={activeScenario.id}
          onChange={(e) => store.setActiveScenario(e.target.value)}
        >
          {workspace.scenarios.map((sc) => (
            <option key={sc.id} value={sc.id}>
              {sc.name}
              {sc.locked ? ` [${t(locale, 'app.readonlyBadge')}]` : ''}
            </option>
          ))}
        </select>

        <button type="button" className="os-btn" onClick={openSaveAs} title={t(locale, 'app.saveAs')}>
          <Save size={14} />
          <span className="hide-sm">{t(locale, 'app.saveAs')}</span>
        </button>

        <button type="button" className="os-btn primary" onClick={onOpenImport}>
          <Upload size={14} />
          <span className="hide-sm">{t(locale, 'app.importResume')}</span>
        </button>

        <div className="os-icon-group">
          <button
            type="button"
            className="os-icon-btn"
            disabled={!store.canUndo}
            onClick={store.undo}
            title={`${t(locale, 'app.undo')} (Ctrl+Z)`}
            aria-label={t(locale, 'app.undo')}
          >
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            className="os-icon-btn"
            disabled={!store.canRedo}
            onClick={store.redo}
            title={`${t(locale, 'app.redo')} (Ctrl+Y)`}
            aria-label={t(locale, 'app.redo')}
          >
            <Redo2 size={15} />
          </button>
        </div>

        <div className="os-dropdown-wrap">
          <button
            type="button"
            className="os-btn"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span>{t(locale, 'app.exportMenu')}</span>
            <ChevronDown size={14} />
          </button>
          {menuOpen && (
            <>
              <div className="os-dropdown-backdrop" onClick={() => setMenuOpen(false)} />
              <div className="os-dropdown" role="menu">
                <div className="os-dd-head">{t(locale, 'menu.scenarioSection')}</div>
                <button type="button" role="menuitem" onClick={openRename} disabled={!!activeScenario.locked}>
                  <FileText size={14} /> {t(locale, 'menu.renameScenario')}
                </button>
                <button type="button" role="menuitem" onClick={openSaveAs}>
                  <Save size={14} /> {t(locale, 'menu.duplicateScenario')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="danger"
                  disabled={!!activeScenario.locked || workspace.scenarios.length <= 1}
                  onClick={() => {
                    setMenuOpen(false);
                    store.deleteScenario(activeScenario.id);
                  }}
                >
                  <Trash2 size={14} /> {t(locale, 'menu.deleteScenario')}
                </button>

                <div className="os-dd-head">{t(locale, 'menu.exportSection')}</div>
                <button type="button" role="menuitem" onClick={handleExportProposal}>
                  <Printer size={14} /> {t(locale, 'menu.exportProposal')}
                </button>
                <button type="button" role="menuitem" onClick={handleExportChangesCsv}>
                  <FileSpreadsheet size={14} /> {t(locale, 'menu.exportChangesCsv')}
                </button>
                <button type="button" role="menuitem" onClick={handleExportDirectoryCsv}>
                  <FileSpreadsheet size={14} /> {t(locale, 'menu.exportDirectoryCsv')}
                </button>

                <div className="os-dd-head">{t(locale, 'menu.dataSection')}</div>
                <button type="button" role="menuitem" onClick={handleExportBackup}>
                  <Download size={14} /> {t(locale, 'menu.exportBackup')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    backupInputRef.current?.click();
                  }}
                >
                  <FolderUp size={14} /> {t(locale, 'menu.importBackup')}
                </button>
                <button type="button" role="menuitem" onClick={handleExportStandard}>
                  <Download size={14} /> {t(locale, 'menu.exportStandard')}
                </button>

                <div className="os-dd-head">{t(locale, 'menu.rulesSection')}</div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenTemplates();
                  }}
                >
                  <Layers size={14} /> {t(locale, 'menu.templateManager')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="danger"
                  onClick={() => {
                    setMenuOpen(false);
                    if (window.confirm(t(locale, 'menu.resetTemplate') + '?')) {
                      store.resetCurrentTemplate();
                    }
                  }}
                >
                  <RotateCcw size={14} /> {t(locale, 'menu.resetTemplate')}
                </button>
              </div>
            </>
          )}
        </div>
        <input
          ref={backupInputRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={handleBackupFile}
        />
      </div>

      <div className="os-segmented os-lang-seg" aria-label="Language">
        {(['zh', 'en', 'ja'] as Locale[]).map((code) => (
          <button
            key={code}
            type="button"
            className={locale === code ? 'active' : ''}
            onClick={() => setLocale(code)}
          >
            {code === 'zh' ? '中' : code === 'en' ? 'EN' : '日'}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="os-icon-btn"
        onClick={cycleTheme}
        title={
          theme === 'system'
            ? t(locale, 'app.themeSystem')
            : theme === 'light'
              ? t(locale, 'app.themeLight')
              : t(locale, 'app.themeDark')
        }
        aria-label={t(locale, 'app.themeSystem')}
      >
        {theme === 'system' ? <Monitor size={15} /> : theme === 'light' ? <Sun size={15} /> : <Moon size={15} />}
      </button>

      <ModalDialog
        open={scenarioModal !== null}
        title={scenarioModal === 'saveAs' ? t(locale, 'app.saveAs') : t(locale, 'menu.renameScenario')}
        onClose={() => setScenarioModal(null)}
        width="sm"
      >
        <form onSubmit={submitScenarioModal} className="os-form-stack">
          <label className="os-field">
            <span>{t(locale, 'app.scenarioLabel')}</span>
            <input
              type="text"
              className="os-input"
              value={scenarioNameInput}
              onChange={(e) => setScenarioNameInput(e.target.value)}
              autoFocus
              required
            />
          </label>
          <div className="os-form-actions">
            <button type="button" className="os-btn" onClick={() => setScenarioModal(null)}>
              {t(locale, 'common.cancel')}
            </button>
            <button type="submit" className="os-btn primary">
              {t(locale, 'common.confirm')}
            </button>
          </div>
        </form>
      </ModalDialog>
    </header>
  );
};
