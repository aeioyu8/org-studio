import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import type { OrgStore } from '../store/useOrgStore';
import type { ExperienceItem, Person } from '../types/org';
import { createEmptyPerson, uid } from '../engine/mutations';
import { t, tl } from '../i18n';
import { ModalDialog } from './ModalDialog';
import { PersonAvatar } from './LeftPanel';

interface PersonFormModalProps {
  store: OrgStore;
  open: boolean;
  personId: string | null; // null = create new
  onClose: () => void;
}

async function resizePhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 220;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const PersonFormModal: React.FC<PersonFormModalProps> = ({
  store,
  open,
  personId,
  onClose,
}) => {
  const { locale, template, workspace } = store;
  const [draft, setDraft] = useState<Person>(() => createEmptyPerson(template));
  const [tagsText, setTagsText] = useState('');

  useEffect(() => {
    if (!open) return;
    const existing = personId ? workspace.people[personId] : null;
    const initial = existing ? structuredClone(existing) : createEmptyPerson(template);
    setDraft(initial);
    setTagsText((initial.tags || []).join(', '));
  }, [open, personId, workspace.people, template]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await resizePhotoFile(file);
      setDraft((d) => ({ ...d, photo: dataUrl }));
    } catch {
      // ignore
    }
  };

  const addExperience = () => {
    const item: ExperienceItem = {
      id: uid('exp'),
      period: '',
      description: '',
      isCurrent: false,
    };
    setDraft((d) => ({ ...d, experience: [...d.experience, item] }));
  };

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    setDraft((d) => ({
      ...d,
      experience: d.experience.map((ex) => (ex.id === id ? { ...ex, ...patch } : ex)),
    }));
  };

  const removeExperience = (id: string) => {
    setDraft((d) => ({
      ...d,
      experience: d.experience.filter((ex) => ex.id !== id),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    const finalPerson: Person = {
      ...draft,
      name: draft.name.trim(),
      tags: tagsText
        .split(/[,，、]+/)
        .map((x) => x.trim())
        .filter(Boolean),
      experience: draft.experience.filter((ex) => ex.period.trim() || ex.description.trim()),
    };
    store.upsertPerson(finalPerson, !personId);
    store.setSelection({ kind: 'person', id: finalPerson.id });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      title={personId ? t(locale, 'personForm.editTitle') : t(locale, 'personForm.createTitle')}
      onClose={onClose}
      width="lg"
    >
      <form onSubmit={handleSubmit} className="os-form-stack">
        <div className="os-photo-row">
          <PersonAvatar person={draft} size="lg" />
          <div className="os-photo-controls">
            <label className="os-btn compact">
              <Upload size={13} /> {t(locale, 'personForm.uploadPhoto')}
              <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
            </label>
            {draft.photo && (
              <button
                type="button"
                className="os-btn compact danger"
                onClick={() => setDraft((d) => ({ ...d, photo: '' }))}
              >
                {t(locale, 'personForm.clearPhoto')}
              </button>
            )}
          </div>
        </div>

        <div className="os-grid-3">
          <label className="os-field">
            <span>{t(locale, 'personForm.name')}</span>
            <input
              type="text"
              className="os-input"
              required
              autoFocus
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </label>
          <label className="os-field">
            <span>{t(locale, 'personForm.englishName')}</span>
            <input
              type="text"
              className="os-input"
              value={draft.englishName || ''}
              onChange={(e) => setDraft({ ...draft, englishName: e.target.value })}
            />
          </label>
          <label className="os-field">
            <span>{t(locale, 'personForm.employeeId')}</span>
            <input
              type="text"
              className="os-input"
              value={draft.employeeId || ''}
              onChange={(e) => setDraft({ ...draft, employeeId: e.target.value })}
            />
          </label>
        </div>

        <div className="os-grid-3">
          <label className="os-field">
            <span>{t(locale, 'personForm.rank')}</span>
            <select
              className="os-select"
              value={draft.level}
              onChange={(e) => setDraft({ ...draft, level: e.target.value })}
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
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            >
              {template.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {tl(locale, cat.label)}
                </option>
              ))}
            </select>
          </label>
          <label className="os-field">
            <span>{t(locale, 'personForm.gender')}</span>
            <select
              className="os-select"
              value={draft.gender || ''}
              onChange={(e) =>
                setDraft({ ...draft, gender: e.target.value as Person['gender'] })
              }
            >
              <option value="">{t(locale, 'personForm.genderUnset')}</option>
              <option value="M">{t(locale, 'personForm.genderM')}</option>
              <option value="F">{t(locale, 'personForm.genderF')}</option>
              <option value="Other">{t(locale, 'personForm.genderOther')}</option>
            </select>
          </label>
        </div>

        <div className="os-grid-3">
          <label className="os-field">
            <span>{t(locale, 'personForm.birthDate')}</span>
            <input
              type="text"
              className="os-input"
              placeholder="1988-06"
              value={draft.birthDate || ''}
              onChange={(e) => setDraft({ ...draft, birthDate: e.target.value })}
            />
          </label>
          <label className="os-field">
            <span>{t(locale, 'personForm.joinDate')}</span>
            <input
              type="text"
              className="os-input"
              placeholder="2020-04-01"
              value={draft.joinDate || ''}
              onChange={(e) => setDraft({ ...draft, joinDate: e.target.value })}
            />
          </label>
          <label className="os-field">
            <span>{t(locale, 'personForm.location')}</span>
            <input
              type="text"
              className="os-input"
              value={draft.location || ''}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
            />
          </label>
        </div>

        <div className="os-grid-2">
          <label className="os-field">
            <span>{t(locale, 'personForm.department')}</span>
            <input
              type="text"
              className="os-input"
              value={draft.department || ''}
              onChange={(e) => setDraft({ ...draft, department: e.target.value })}
            />
          </label>
          <label className="os-field">
            <span>{t(locale, 'personForm.title')}</span>
            <input
              type="text"
              className="os-input"
              value={draft.title || ''}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </label>
        </div>

        <div className="os-grid-2">
          <label className="os-field">
            <span>{t(locale, 'personForm.education')}</span>
            <input
              type="text"
              className="os-input"
              value={draft.education || ''}
              onChange={(e) => setDraft({ ...draft, education: e.target.value })}
            />
          </label>
          <label className="os-field">
            <span>{t(locale, 'personForm.major')}</span>
            <input
              type="text"
              className="os-input"
              value={draft.major || ''}
              onChange={(e) => setDraft({ ...draft, major: e.target.value })}
            />
          </label>
        </div>

        <div className="os-grid-2">
          <label className="os-field">
            <span>{t(locale, 'personForm.email')}</span>
            <input
              type="email"
              className="os-input"
              value={draft.email || ''}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
            />
          </label>
          <label className="os-field">
            <span>{t(locale, 'personForm.phone')}</span>
            <input
              type="tel"
              className="os-input"
              value={draft.phone || ''}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            />
          </label>
        </div>

        {template.customFields.length > 0 && (
          <div className="os-form-box">
            <h4>{t(locale, 'personForm.customFieldsTitle')} ({tl(locale, template.name)})</h4>
            <div className="os-grid-2">
              {template.customFields.map((cf) => (
                <label key={cf.key} className="os-field">
                  <span>{tl(locale, cf.label)}</span>
                  {cf.type === 'select' && cf.options ? (
                    <select
                      className="os-select"
                      value={draft.customFields[cf.key] || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          customFields: { ...draft.customFields, [cf.key]: e.target.value },
                        })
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
                      placeholder={cf.placeholder ? tl(locale, cf.placeholder) : ''}
                      value={draft.customFields[cf.key] || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          customFields: { ...draft.customFields, [cf.key]: e.target.value },
                        })
                      }
                    />
                  )}
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="os-grid-2">
          <label className="os-field">
            <span>{t(locale, 'personForm.tags')}</span>
            <input
              type="text"
              className="os-input"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
            />
          </label>
          <label className="os-field">
            <span>{t(locale, 'personForm.certifications')}</span>
            <input
              type="text"
              className="os-input"
              value={draft.certifications || ''}
              onChange={(e) => setDraft({ ...draft, certifications: e.target.value })}
            />
          </label>
        </div>

        <label className="os-field">
          <span>{t(locale, 'personForm.awards')}</span>
          <input
            type="text"
            className="os-input"
            value={draft.awards || ''}
            onChange={(e) => setDraft({ ...draft, awards: e.target.value })}
          />
        </label>

        <div className="os-form-box">
          <div className="os-sec-head">
            <h4>{t(locale, 'personForm.experienceTitle')}</h4>
            <button type="button" className="os-btn compact" onClick={addExperience}>
              <Plus size={13} /> {t(locale, 'personForm.addExperience')}
            </button>
          </div>
          {draft.experience.map((ex) => (
            <div key={ex.id} className="os-exp-editor-row">
              <input
                type="text"
                className="os-input compact"
                placeholder={t(locale, 'personForm.expPeriod')}
                value={ex.period}
                onChange={(e) => updateExperience(ex.id, { period: e.target.value })}
              />
              <input
                type="text"
                className="os-input compact"
                placeholder={t(locale, 'personForm.expDesc')}
                value={ex.description}
                onChange={(e) => updateExperience(ex.id, { description: e.target.value })}
              />
              <label className="os-mini-check">
                <input
                  type="checkbox"
                  checked={!!ex.isCurrent}
                  onChange={(e) => updateExperience(ex.id, { isCurrent: e.target.checked })}
                />
                <span>{t(locale, 'personForm.expCurrent')}</span>
              </label>
              <button
                type="button"
                className="os-icon-btn danger"
                onClick={() => removeExperience(ex.id)}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>

        <label className="os-field">
          <span>{t(locale, 'personForm.notes')}</span>
          <textarea
            className="os-textarea"
            rows={2}
            value={draft.notes || ''}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
          />
        </label>

        <div className="os-form-actions">
          <button type="button" className="os-btn" onClick={onClose}>
            {t(locale, 'personForm.cancel')}
          </button>
          <button type="submit" className="os-btn primary">
            {t(locale, 'personForm.save')}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
};
