import React, { useRef, useState } from 'react';
import { Check, Download, Upload } from 'lucide-react';
import type { OrgStore } from '../store/useOrgStore';
import { BUILTIN_TEMPLATES, validateCustomTemplate } from '../templates';
import { triggerDownload } from '../engine/export';
import { t, tl } from '../i18n';
import { ModalDialog } from './ModalDialog';

interface TemplateModalProps {
  store: OrgStore;
  open: boolean;
  onClose: () => void;
}

export const TemplateModal: React.FC<TemplateModalProps> = ({ store, open, onClose }) => {
  const { locale, template, workspace } = store;
  const fileRef = useRef<HTMLInputElement>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const allTemplates = [
    ...BUILTIN_TEMPLATES,
    ...Object.values(workspace.customTemplates || {}),
  ];

  const handleSelect = (tplId: string) => {
    if (tplId === template.id) {
      onClose();
      return;
    }
    const target = allTemplates.find((x) => x.id === tplId);
    if (!target) return;
    if (
      window.confirm(
        t(locale, 'templates.switchConfirm', { name: tl(locale, target.name) })
      )
    ) {
      store.switchTemplate(tplId);
      onClose();
    }
  };

  const handleExportCurrent = () => {
    triggerDownload(
      `orgstudio-template-${template.id}.json`,
      JSON.stringify(template, null, 2),
      'application/json'
    );
    store.showToast(t(locale, 'toast.copied'));
  };

  const handleImportCustom = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg('');
    try {
      const text = await file.text();
      const custom = validateCustomTemplate(JSON.parse(text.replace(/^\uFEFF/, '')));
      store.switchTemplate(custom.id, custom);
      store.showToast(t(locale, 'templates.importSuccess', { name: tl(locale, custom.name) }));
      onClose();
    } catch (err) {
      setErrorMsg(
        t(locale, 'templates.importError', {
          msg: err instanceof Error ? err.message : 'Invalid JSON',
        })
      );
    }
  };

  return (
    <ModalDialog
      open={open}
      title={t(locale, 'templates.title')}
      onClose={onClose}
      width="xl"
    >
      <div className="os-form-stack">
        <div className="os-row-between">
          <p className="os-muted" style={{ margin: 0 }}>
            {t(locale, 'templates.desc')}
          </p>
          <div className="os-row-actions">
            <button type="button" className="os-btn compact" onClick={handleExportCurrent}>
              <Download size={14} /> {t(locale, 'templates.exportCurrent')}
            </button>
            <button
              type="button"
              className="os-btn compact primary"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={14} /> {t(locale, 'templates.importCustom')}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={handleImportCustom}
            />
          </div>
        </div>

        {errorMsg && <div className="os-alert error">{errorMsg}</div>}

        <div className="os-tpl-grid">
          {allTemplates.map((tpl) => {
            const isActive = tpl.id === template.id;
            return (
              <div
                key={tpl.id}
                className={`os-tpl-card ${isActive ? 'active' : ''}`}
                style={{ ['--tpl-accent' as string]: tpl.accentColor }}
              >
                <div className="os-tpl-head">
                  <span className="os-tpl-icon">{tpl.icon}</span>
                  <div>
                    <strong>{tl(locale, tpl.name)}</strong>
                    <small>{tl(locale, tpl.region)}</small>
                  </div>
                  {isActive && (
                    <span className="os-active-pill">
                      <Check size={12} /> {t(locale, 'templates.active')}
                    </span>
                  )}
                </div>

                <p className="os-tpl-desc">{tl(locale, tpl.description)}</p>

                <div className="os-tpl-meta">
                  <div>
                    <span>{t(locale, 'templates.levelsLabel')}: </span>
                    {tpl.levels.map((l) => tl(locale, l.shortLabel)).join(' → ')}
                  </div>
                  <div>
                    <span>{t(locale, 'templates.categoriesLabel')}: </span>
                    {tpl.categories.map((c) => tl(locale, c.label)).join(' · ')}
                  </div>
                  {tpl.customFields.length > 0 && (
                    <div>
                      <span>{t(locale, 'templates.customFieldsLabel')}: </span>
                      {tpl.customFields.map((f) => tl(locale, f.label)).join(' · ')}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className={`os-btn ${isActive ? '' : 'primary'}`}
                  disabled={isActive}
                  onClick={() => handleSelect(tpl.id)}
                >
                  {isActive ? t(locale, 'templates.active') : t(locale, 'templates.useTemplate')}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </ModalDialog>
  );
};
