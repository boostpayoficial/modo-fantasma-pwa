import React, { useCallback, useEffect, useState } from 'react';
import { Bell, BellOff, User } from 'lucide-react';
import { apiFetch, clearClientCachesForIsolation } from './api.js';
import {
  detectPlatform,
  getCurrentPushSubscription,
  isStandaloneMode,
  subscribeToWebPush,
  unsubscribeFromWebPush,
} from './pwa.js';
import InstallGate from './components/InstallGate.jsx';
import LoginFlow from './components/LoginFlow.jsx';
import BottomNav from './components/BottomNav.jsx';
import TutorialDetail from './components/TutorialDetail.jsx';
import InteractiveTour from './components/InteractiveTour.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import Toast from './components/Toast.jsx';
import HomePage from './pages/HomePage.jsx';
import TutorialsPage from './pages/TutorialsPage.jsx';
import ShortcutsPage from './pages/ShortcutsPage.jsx';
import ChecklistPage from './pages/ChecklistPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

export default function App() {
  const [standalone, setStandalone] = useState(() => isStandaloneMode());
  const [platform] = useState(() => detectPlatform());
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  const [bootLoading, setBootLoading] = useState(true);
  const [user, setUser] = useState(null);

  const [activeTab, setActiveTab] = useState('home');
  const [content, setContent] = useState({
    isLocked: false,
    categories: [],
    tutorials: [],
    shortcuts: [],
    checklistItems: [],
    progress: {},
    notes: {},
    checklist: {},
  });
  const [selectedTutorialId, setSelectedTutorialId] = useState(null);

  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((curr) => (curr && curr.message === message ? null : curr));
    }, 3000);
  }, []);

  // Monitora instalação do PWA (obrigatória antes de liberar o login)
  useEffect(() => {
    const mq = window.matchMedia && window.matchMedia('(display-mode: standalone)');
    const handleDisplayChange = () => setStandalone(isStandaloneMode());

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setStandalone(true);
      notify('App instalado com sucesso! Abra pelo ícone na tela inicial.');
    };

    if (mq && mq.addEventListener) {
      mq.addEventListener('change', handleDisplayChange);
    }
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      if (mq && mq.removeEventListener) {
        mq.removeEventListener('change', handleDisplayChange);
      }
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [notify]);

  const loadContent = useCallback(async () => {
    const data = await apiFetch('/api/content');
    setContent(data);

    // Deep-link vindo de notificação Web Push
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    const tutorialParam = params.get('tutorial');
    if (tabParam) {
      setActiveTab(tabParam);
    }
    if (tutorialParam && data.tutorials?.some((t) => t.id === tutorialParam)) {
      setSelectedTutorialId(tutorialParam);
    }
    if (tabParam || tutorialParam) {
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const refreshPushState = useCallback(async () => {
    try {
      const sub = await getCurrentPushSubscription();
      setPushEnabled(Boolean(sub));
    } catch {
      setPushEnabled(false);
    }
  }, []);

  // Carrega sessão autenticada via cookie HttpOnly
  useEffect(() => {
    let active = true;
    (async () => {
      if (!standalone) {
        setBootLoading(false);
        return;
      }
      try {
        const me = await apiFetch('/api/auth/me');
        if (!active) return;
        setUser(me.user);
        await loadContent();
        await refreshPushState();
        if (!me.user.onboarding_completed) {
          setTourActive(true);
        }
      } catch {
        if (!active) return;
        setUser(null);
      } finally {
        if (active) setBootLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [standalone, loadContent, refreshPushState]);

  async function handleInstallClick() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice && choice.outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  }

  async function handleAuthenticated(loggedUser) {
    // Isolamento total: reseta todo estado em memória antes de carregar a nova conta
    setContent({
      isLocked: false,
      categories: [],
      tutorials: [],
      shortcuts: [],
      checklistItems: [],
      progress: {},
      notes: {},
      checklist: {},
    });
    setSelectedTutorialId(null);
    setActiveTab('home');
    setUser(loggedUser);

    await loadContent();
    await refreshPushState();

    if (!loggedUser.onboarding_completed) {
      setTourActive(true);
    }
  }

  async function handleLogout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // continua limpando estado local
    }
    clearClientCachesForIsolation();
    setUser(null);
    setSelectedTutorialId(null);
    setTourActive(false);
    setActiveTab('home');
    setContent({
      isLocked: false,
      categories: [],
      tutorials: [],
      shortcuts: [],
      checklistItems: [],
      progress: {},
      notes: {},
      checklist: {},
    });
    notify('Você saiu da sua conta.');
  }

  async function handleFinishTour() {
    setTourActive(false);
    if (user && !user.onboarding_completed) {
      setUser((prev) => (prev ? { ...prev, onboarding_completed: true } : prev));
      apiFetch('/api/auth/onboarding-complete', { method: 'POST' }).catch(() => {});
    }
  }

  async function handleEnablePush() {
    setPushLoading(true);
    try {
      await subscribeToWebPush();
      setPushEnabled(true);
      notify('Notificações Web Push ativadas!');
    } catch (err) {
      notify(err.message || 'Erro ao ativar notificações.', 'error');
    } finally {
      setPushLoading(false);
    }
  }

  async function handleDisablePush() {
    setPushLoading(true);
    try {
      await unsubscribeFromWebPush();
      setPushEnabled(false);
      notify('Notificações desativadas.');
    } catch (err) {
      notify(err.message || 'Erro ao desativar.', 'error');
    } finally {
      setPushLoading(false);
    }
  }

  async function handleTestPush() {
    try {
      if (!pushEnabled) {
        await subscribeToWebPush();
        setPushEnabled(true);
      }
      const res = await apiFetch('/api/push/test', { method: 'POST' });
      if (res.sent > 0) {
        notify('Push de teste enviado! Confira sua barra de status.');
      } else {
        notify('Ative as notificações neste aparelho primeiro.', 'error');
      }
    } catch (err) {
      notify(err.message || 'Erro ao testar push.', 'error');
    }
  }

  async function handleToggleComplete(tutorialId, completed) {
    const res = await apiFetch(`/api/progress/${tutorialId}`, {
      method: 'POST',
      body: JSON.stringify({ completed }),
    });
    setContent((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        [tutorialId]: {
          ...(prev.progress[tutorialId] || {}),
          completed: res.completed,
          favorite: res.favorite,
        },
      },
    }));
    notify(res.completed ? 'Tutorial marcado como concluído!' : 'Marcado como pendente.');
  }

  async function handleToggleFavorite(tutorialId, favorite) {
    const res = await apiFetch(`/api/progress/${tutorialId}`, {
      method: 'POST',
      body: JSON.stringify({ favorite }),
    });
    setContent((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        [tutorialId]: {
          ...(prev.progress[tutorialId] || {}),
          completed: res.completed,
          favorite: res.favorite,
        },
      },
    }));
  }

  async function handleSaveNote(tutorialId, note) {
    await apiFetch(`/api/notes/${tutorialId}`, {
      method: 'PUT',
      body: JSON.stringify({ note }),
    });
    setContent((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [tutorialId]: note,
      },
    }));
  }

  async function handleToggleChecklist(itemId, checked) {
    const res = await apiFetch(`/api/checklist/${itemId}`, {
      method: 'POST',
      body: JSON.stringify({ checked }),
    });
    setContent((prev) => ({
      ...prev,
      checklist: {
        ...prev.checklist,
        [itemId]: res.checked,
      },
    }));
  }

  // 1) GATE OBRIGATÓRIO DE INSTALAÇÃO DO PWA (iOS & Android)
  if (!standalone) {
    return (
      <>
        <Toast toast={toast} />
        <InstallGate
          platform={platform}
          deferredPrompt={deferredPrompt}
          onInstallClick={handleInstallClick}
        />
      </>
    );
  }

  // 2) Loading inicial
  if (bootLoading) {
    return (
      <div className="auth-screen" style={{ alignItems: 'center' }}>
        <img src="/logo.webp" alt="Modo Fantasma" className="auth-logo" />
        <span className="spinner" />
      </div>
    );
  }

  // 3) Login em 2 etapas (sem cadastro público)
  if (!user) {
    return (
      <>
        <Toast toast={toast} />
        <LoginFlow onAuthenticated={handleAuthenticated} />
      </>
    );
  }

  // 4) App principal autenticado
  const selectedTutorial = content.tutorials.find((t) => t.id === selectedTutorialId) || null;
  const isAdmin = user.role === 'admin';

  return (
    <div className="app-shell">
      <Toast toast={toast} />

      {/* Header fixo mobile-native */}
      <header className="app-header">
        <div className="brand-row">
          <img src="/logo.webp" alt="Modo Fantasma" className="brand-logo" />
          <div>
            <div className="brand-title">Modo Fantasma</div>
            <div className="brand-sub">
              {isAdmin ? 'PAINEL ADMIN' : 'HACKS & PRIVACIDADE'}
            </div>
          </div>
        </div>

        <div className="row-center">
          <button
            type="button"
            className={`icon-btn ${pushEnabled ? 'accent' : ''}`}
            data-tour="push-btn"
            onClick={pushEnabled ? handleTestPush : handleEnablePush}
            disabled={pushLoading}
            aria-label="Notificações Push"
            title={pushEnabled ? 'Push ativo (toque para testar)' : 'Ativar notificações push'}
          >
            {pushEnabled ? <Bell size={18} /> : <BellOff size={18} />}
          </button>

          {isAdmin && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setActiveTab('profile')}
              aria-label="Meu Perfil"
            >
              <User size={18} />
            </button>
          )}
        </div>
      </header>

      {/* Conteúdo das abas */}
      <main>
        {activeTab === 'home' && (
          <HomePage
            user={user}
            tutorials={content.tutorials}
            progress={content.progress}
            checklistItems={content.checklistItems}
            checklist={content.checklist}
            isLocked={content.isLocked}
            pushEnabled={pushEnabled}
            onEnablePush={handleEnablePush}
            onOpenTutorial={(t) => setSelectedTutorialId(t.id)}
            onGoToTab={setActiveTab}
            onStartTour={() => setTourActive(true)}
          />
        )}

        {activeTab === 'tutorials' && (
          <TutorialsPage
            tutorials={content.tutorials}
            categories={content.categories}
            progress={content.progress}
            onOpenTutorial={(t) => setSelectedTutorialId(t.id)}
          />
        )}

        {activeTab === 'shortcuts' && (
          <ShortcutsPage
            shortcuts={content.shortcuts}
            isLocked={content.isLocked}
            onNotify={notify}
          />
        )}

        {activeTab === 'checklist' && (
          <ChecklistPage
            items={content.checklistItems}
            checklist={content.checklist}
            onToggleItem={handleToggleChecklist}
          />
        )}

        {activeTab === 'profile' && (
          <ProfilePage
            user={user}
            pushEnabled={pushEnabled}
            pushLoading={pushLoading}
            onEnablePush={handleEnablePush}
            onDisablePush={handleDisablePush}
            onTestPush={handleTestPush}
            onStartTour={() => setTourActive(true)}
            onLogout={handleLogout}
          />
        )}

        {activeTab === 'admin' && isAdmin && (
          <AdminPanel
            onStartTour={() => setTourActive(true)}
            onNotify={notify}
            onLogout={handleLogout}
            onTestPush={handleTestPush}
          />
        )}
      </main>

      {/* Nav Bar Mobile */}
      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        isAdmin={isAdmin}
      />

      {/* Reader de tutorial */}
      {selectedTutorial && (
        <TutorialDetail
          tutorial={selectedTutorial}
          progress={content.progress[selectedTutorial.id]}
          note={content.notes[selectedTutorial.id]}
          onClose={() => setSelectedTutorialId(null)}
          onToggleComplete={handleToggleComplete}
          onToggleFavorite={handleToggleFavorite}
          onSaveNote={handleSaveNote}
          onNotify={notify}
        />
      )}

      {/* Tutorial Interativo (primeiro login + botão no Admin/Perfil) */}
      <InteractiveTour
        active={tourActive}
        isAdmin={isAdmin}
        onTabChange={setActiveTab}
        onFinish={handleFinishTour}
      />
    </div>
  );
}
