import React, { useState } from 'react';
import { useOrgStore } from './store/useOrgStore';
import { TopBar } from './components/TopBar';
import { KpiBar } from './components/KpiBar';
import { LeftPanel } from './components/LeftPanel';
import { OrgCanvas } from './components/OrgCanvas';
import { RightPanel } from './components/RightPanel';
import { TalentDirectory } from './components/TalentDirectory';
import { TemplateModal } from './components/TemplateModal';
import { ResumeImportModal } from './components/ResumeImportModal';
import { PersonFormModal } from './components/PersonFormModal';
import { Toast } from './components/Toast';

export const App: React.FC = () => {
  const store = useOrgStore();
  const [activeTab, setActiveTab] = useState<'org' | 'talent'>('org');
  const [leftTab, setLeftTab] = useState<'talent' | 'pool'>('talent');
  const [rightTab, setRightTab] = useState<'detail' | 'stats' | 'diag' | 'diff'>('detail');
  const [leftHidden, setLeftHidden] = useState(false);
  const [rightHidden, setRightHidden] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [compareBaseline, setCompareBaseline] = useState(true);
  const [focusNodeSignal, setFocusNodeSignal] = useState<{ nodeId: string; seq: number } | null>(null);

  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [personModal, setPersonModal] = useState<{ open: boolean; personId: string | null }>({
    open: false,
    personId: null,
  });

  const focusMode = leftHidden && rightHidden;

  const locateNode = (nodeId: string) => {
    setFocusNodeSignal((prev) => ({ nodeId, seq: (prev?.seq || 0) + 1 }));
  };

  const handleToggleFocus = () => {
    const next = !focusMode;
    setLeftHidden(next);
    setRightHidden(next);
  };

  const handleJumpSection = (tab: 'stats' | 'diag' | 'diff', nodeId?: string) => {
    setRightHidden(false);
    setRightTab(tab);
    if (nodeId) {
      store.setSelection({ kind: 'node', id: nodeId });
      locateNode(nodeId);
    }
  };

  const handleLocateFromDirectory = (personId: string, nodeId?: string) => {
    setActiveTab('org');
    store.setSelection({ kind: 'person', id: personId });
    setRightHidden(false);
    setRightTab('detail');
    if (nodeId) {
      window.setTimeout(() => locateNode(nodeId), 60);
    } else {
      setLeftHidden(false);
      setLeftTab('pool');
    }
  };

  return (
    <div className="os-app">
      <TopBar
        store={store}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenTemplates={() => setTemplatesOpen(true)}
        onOpenImport={() => setImportOpen(true)}
      />

      {activeTab === 'org' ? (
        <main className="os-org-view">
          <KpiBar
            store={store}
            compareBaseline={compareBaseline}
            onJumpSection={handleJumpSection}
            onOpenPool={() => {
              setLeftHidden(false);
              setLeftTab('pool');
            }}
          />
          <div className="os-workspace">
            {!leftHidden && (
              <LeftPanel
                store={store}
                leftTab={leftTab}
                onLeftTabChange={setLeftTab}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onCollapse={() => setLeftHidden(true)}
                onLocateNode={locateNode}
                onOpenAddPerson={() => setPersonModal({ open: true, personId: null })}
              />
            )}

            <OrgCanvas
              store={store}
              searchQuery={searchQuery}
              compareBaseline={compareBaseline}
              onCompareBaselineChange={setCompareBaseline}
              focusMode={focusMode}
              onToggleFocusMode={handleToggleFocus}
              leftHidden={leftHidden}
              rightHidden={rightHidden}
              onShowLeft={() => setLeftHidden(false)}
              onShowRight={() => setRightHidden(false)}
              focusNodeSignal={focusNodeSignal}
            />

            {!rightHidden && (
              <RightPanel
                store={store}
                rightTab={rightTab}
                onRightTabChange={setRightTab}
                onCollapse={() => setRightHidden(true)}
                onLocateNode={locateNode}
                onEditPersonFull={(personId) => setPersonModal({ open: true, personId })}
              />
            )}
          </div>
        </main>
      ) : (
        <main className="os-talent-main">
          <TalentDirectory
            store={store}
            onEditPerson={(personId) => setPersonModal({ open: true, personId })}
            onAddPerson={() => setPersonModal({ open: true, personId: null })}
            onOpenImport={() => setImportOpen(true)}
            onLocateInChart={handleLocateFromDirectory}
          />
        </main>
      )}

      <TemplateModal
        store={store}
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
      />

      <ResumeImportModal
        store={store}
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={() => {
          setActiveTab('org');
          setLeftHidden(false);
          setLeftTab('pool');
        }}
      />

      <PersonFormModal
        store={store}
        open={personModal.open}
        personId={personModal.personId}
        onClose={() => setPersonModal({ open: false, personId: null })}
      />

      <Toast
        toast={store.toast}
        locale={store.locale}
        onUndo={store.undo}
        onDismiss={store.dismissToast}
      />
    </div>
  );
};

export default App;
