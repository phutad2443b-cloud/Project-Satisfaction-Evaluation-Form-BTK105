import React, { useState, useEffect } from 'react';
import { 
  DEFAULT_SCHOOL_SETTINGS, 
  DEFAULT_SYSTEM_USERS, 
  INITIAL_PROJECTS, 
  generateInitialResponses 
} from './data/initialData';
import { EvaluationResponse, Project, SchoolSettings, SystemUser } from './types';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { EvaluationForm } from './components/EvaluationForm';
import { Dashboard } from './components/Dashboard';
import { ProjectManager } from './components/ProjectManager';
import { GoogleSheetsModal } from './components/GoogleSheetsModal';
import { PrintReportView } from './components/PrintReportView';
import { AdminSettings } from './components/AdminSettings';
import { LoginModal } from './components/LoginModal';
import { AdminLoginPage } from './components/AdminLoginPage';
import { sendSingleResponseToWebhook, syncBatchToWebhook } from './utils/googleSheetsSync';

const STORAGE_KEY_SETTINGS = 'talatkhet105_settings_v2';
const STORAGE_KEY_PROJECTS = 'talatkhet105_projects_v2';
const STORAGE_KEY_RESPONSES = 'talatkhet105_responses_v2';

export default function App() {
  // Settings State with Local Storage fallback
  const [settings, setSettings] = useState<SchoolSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      return saved ? JSON.parse(saved) : DEFAULT_SCHOOL_SETTINGS;
    } catch {
      return DEFAULT_SCHOOL_SETTINGS;
    }
  });

  // Projects State
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROJECTS);
      return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  // Responses State
  const [responses, setResponses] = useState<EvaluationResponse[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RESPONSES);
      return saved ? JSON.parse(saved) : generateInitialResponses();
    } catch {
      return generateInitialResponses();
    }
  });

  // Active Tab & Navigation
  const [activeTab, setActiveTab] = useState<'evaluate' | 'dashboard' | 'projects' | 'sheets' | 'print' | 'settings' | 'login'>('dashboard');

  // Authenticated User state (null = Guest respondent)
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(DEFAULT_SYSTEM_USERS[0]); // default logged in for convenience
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  // Sync to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
    } catch (e) {
      console.error('Failed to save projects', e);
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RESPONSES, JSON.stringify(responses));
    } catch (e) {
      console.error('Failed to save responses', e);
    }
  }, [responses]);

  // Submission handler with Google Apps Script Webhook forwarding
  const handleSubmitResponse = async (newResponse: EvaluationResponse): Promise<boolean> => {
    // 1. Add locally
    setResponses(prev => [newResponse, ...prev]);

    // 2. Push to Google Apps Script Webhook if configured
    if (settings.googleSheetWebhookUrl && settings.googleSheetWebhookUrl.startsWith('http')) {
      sendSingleResponseToWebhook(settings.googleSheetWebhookUrl, newResponse, projects)
        .catch(err => console.warn('Background sync notice:', err));
    }

    return true;
  };

  // Sync All Offline items to Google Sheets
  const handleSyncAllToGoogleSheets = async (): Promise<void> => {
    if (!settings.googleSheetWebhookUrl) return;
    await syncBatchToWebhook(settings.googleSheetWebhookUrl, responses, projects);
  };

  // Reset Mock Data
  const handleResetMockData = () => {
    if (confirm('คุณต้องการรีเซ็ตข้อมูลโครงการและผลการประเมินตัวอย่างใหม่ทั้งหมดใช่หรือไม่?')) {
      const freshResponses = generateInitialResponses();
      setProjects(INITIAL_PROJECTS);
      setResponses(freshResponses);
      setSettings(DEFAULT_SCHOOL_SETTINGS);
      localStorage.removeItem(STORAGE_KEY_SETTINGS);
      localStorage.removeItem(STORAGE_KEY_PROJECTS);
      localStorage.removeItem(STORAGE_KEY_RESPONSES);
      alert('รีเซ็ตข้อมูลตัวอย่างเรียบร้อยแล้ว!');
    }
  };

  // Compute response count per project
  const responsesCountMap = React.useMemo(() => {
    const map: Record<string, number> = {};
    responses.forEach(r => {
      map[r.projectId] = (map[r.projectId] || 0) + 1;
    });
    return map;
  }, [responses]);

  return (
    <div className="flex h-screen w-full bg-[#f1f5f9] font-sans overflow-hidden text-slate-900 selection:bg-blue-600 selection:text-white">
      
      {/* Left Navigation Sidebar (High Density Dark Slate) */}
      <div className="hidden md:flex shrink-0">
        <Sidebar
          settings={settings}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentUser={currentUser}
          onLoginClick={() => setIsLoginModalOpen(true)}
          onLogout={() => setCurrentUser(null)}
          totalResponsesCount={responses.length}
        />
      </div>

      {/* Main Viewport Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header Navbar */}
        <Header
          settings={settings}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentUser={currentUser}
          onLoginClick={() => setIsLoginModalOpen(true)}
          onLogout={() => setCurrentUser(null)}
          totalResponsesCount={responses.length}
        />

        {/* Main Scrollable Content */}
        <main className="flex-1 overflow-y-auto min-h-0 pb-12">
          {activeTab === 'evaluate' && (
            <EvaluationForm
              projects={projects}
              settings={settings}
              onSubmitResponse={handleSubmitResponse}
            />
          )}

          {activeTab === 'dashboard' && (
            <Dashboard
              projects={projects}
              responses={responses}
              settings={settings}
              currentUser={currentUser}
              onNavigate={setActiveTab}
              onOpenLoginModal={() => setIsLoginModalOpen(true)}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectManager
              projects={projects}
              setProjects={setProjects}
              currentUser={currentUser}
              onRequireLogin={() => setIsLoginModalOpen(true)}
              responsesCountMap={responsesCountMap}
            />
          )}

          {activeTab === 'sheets' && (
            <GoogleSheetsModal
              settings={settings}
              setSettings={setSettings}
              responses={responses}
              projects={projects}
              onSyncAll={handleSyncAllToGoogleSheets}
            />
          )}

          {activeTab === 'print' && (
            <PrintReportView
              projects={projects}
              responses={responses}
              settings={settings}
              onBack={() => setActiveTab('dashboard')}
            />
          )}

          {activeTab === 'settings' && (
            <AdminSettings
              settings={settings}
              setSettings={setSettings}
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              onResetMockData={handleResetMockData}
            />
          )}

          {activeTab === 'login' && (
            <AdminLoginPage
              currentUser={currentUser}
              onLoginSuccess={user => {
                setCurrentUser(user);
              }}
              onLogout={() => setCurrentUser(null)}
              settings={settings}
              onNavigate={setActiveTab}
            />
          )}
        </main>
      </div>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={user => setCurrentUser(user)}
        settings={settings}
      />

    </div>
  );
}
