import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileJson, Upload } from 'lucide-react';
import type { OrgStore } from '../store/useOrgStore';
import type { ResumeValidationResult } from '../types/resume';
import { buildSampleResumePayload, validateResumePayload } from '../engine/resumeImport';
import { triggerDownload } from '../engine/export';
import { t } from '../i18n';
import { ModalDialog } from './ModalDialog';

interface ResumeImportModalProps {
  store: OrgStore;
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}

export const ResumeImportModal: React.FC<ResumeImportModalProps> = ({
  store,
  open,
  onClose,
  onImported,
}) => {
  const { locale, workspace, template } = store;
  const fileRef = useRef<HTMLInputElement>(null);
  const [pasteText, setPasteText] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const [result, setResult] = useState<ResumeValidationResult | null>(null);
  const [parseError, setParseError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [dragging, setDragging] = useState(false);

  const reset = () => {
    setResult(null);
    setParseError('');
    setConfirmed(false);
    setPasteText('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const parseJsonString = (text: string) => {
    setParseError('');
    setConfirmed(false);
    try {
      const parsed = JSON.parse(text.replace(/^\uFEFF/, ''));
      const res = validateResumePayload(parsed, workspace.people);
      setResult(res);
    } catch (err) {
      setResult(null);
      setParseError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const handleFile = async (file: File) => {
    if (file.size > 8 * 1024 * 1024) {
      setParseError('File size must be under 8 MB.');
      return;
    }
    const text = await file.text();
    parseJsonString(text);
  };

  const importableRecords = (result?.items || [])
    .filter((it) => it.status !== 'duplicate_id')
    .map((it) => it.record);

  const handleCommit = () => {
    if (!result?.valid || !confirmed || importableRecords.length === 0) return;
    store.importResumes(importableRecords);
    reset();
    onImported();
    onClose();
  };

  const handleDownloadSample = () => {
    const sample = buildSampleResumePayload(template);
    triggerDownload(
      `orgstudio-resume-sample-${template.id}.json`,
      JSON.stringify(sample, null, 2),
      'application/json'
    );
  };

  return (
    <ModalDialog
      open={open}
      title={t(locale, 'import.title')}
      onClose={handleClose}
      width="lg"
    >
      <div className="os-form-stack">
        <p className="os-muted">{t(locale, 'import.desc')}</p>

        <div
          className={`os-dropzone ${dragging ? 'dragging' : ''}`}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
        >
          <Upload size={24} />
          <strong>{t(locale, 'import.dropZone')}</strong>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) handleFile(f);
            }}
          />
        </div>

        <div className="os-row-between">
          <button
            type="button"
            className="os-btn compact"
            onClick={() => setShowPaste((s) => !s)}
          >
            <FileJson size={14} /> {t(locale, 'import.pasteToggle')}
          </button>
          <button type="button" className="os-btn compact" onClick={handleDownloadSample}>
            <Download size={14} /> {t(locale, 'import.downloadSample')}
          </button>
        </div>

        {showPaste && (
          <div className="os-form-stack">
            <textarea
              className="os-textarea mono"
              rows={6}
              placeholder='{"schemaVersion": "2.0", "people": [...]}'
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
            />
            <div>
              <button
                type="button"
                className="os-btn"
                onClick={() => parseJsonString(pasteText)}
              >
                {t(locale, 'import.parseBtn')}
              </button>
            </div>
          </div>
        )}

        {parseError && (
          <div className="os-alert error">
            <AlertCircle size={16} />
            <span>{parseError}</span>
          </div>
        )}

        {result && !result.valid && (
          <div className="os-alert error">
            <AlertCircle size={16} />
            <ul>
              {result.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {result && result.valid && (
          <div className="os-preview-box">
            <h4>
              <CheckCircle2 size={15} />{' '}
              {t(locale, 'import.previewTitle', { count: result.items.length })} (v{result.schemaVersion})
            </h4>
            <div className="os-preview-list">
              {result.items.map((item, i) => (
                <div key={i} className={`os-preview-row ${item.status}`}>
                  <strong>{item.record.name}</strong>
                  <span className="os-id-pill">{item.record.employeeId}</span>
                  <span className="os-muted">
                    {[item.record.department, item.record.title].filter(Boolean).join(' · ')}
                  </span>
                  <span className={`os-status-pill ${item.status}`}>
                    {item.status === 'new'
                      ? t(locale, 'import.statusNew')
                      : item.status === 'duplicate_id'
                        ? t(locale, 'import.statusDupId')
                        : t(locale, 'import.statusSameName')}
                  </span>
                </div>
              ))}
            </div>

            {importableRecords.length > 0 ? (
              <label className="os-check-field">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                <span>{t(locale, 'import.confirmCheck')}</span>
              </label>
            ) : (
              <div className="os-alert warn">{t(locale, 'import.noValidNew')}</div>
            )}

            <div className="os-form-actions">
              <button type="button" className="os-btn" onClick={handleClose}>
                {t(locale, 'common.cancel')}
              </button>
              <button
                type="button"
                className="os-btn primary"
                disabled={!confirmed || importableRecords.length === 0}
                onClick={handleCommit}
              >
                {t(locale, 'import.commitBtn', { count: importableRecords.length })}
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalDialog>
  );
};
