import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, getToken, setToken } from '../api/client';

const AuthContext = createContext(null);

const ZERO_COUNTS = {
  activeCount: 0,
  incompleteCount: 0,
  starredEndingCount: 0,
  starredCount: 0,
  unreadNotifications: 0
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [counts, setCounts] = useState(ZERO_COUNTS);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [lastLiveEvent, setLastLiveEvent] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [googleClientId, setGoogleClientId] = useState(
    (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
  );
  const [sseSupported, setSseSupported] = useState(true);
  const eventSourceRef = useRef(null);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const pushToast = useCallback((toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const data = await api.me();
      setUser(data.user);
      if (data.counts) setCounts(data.counts);
      return data;
    } catch (err) {
      if (err.status === 401) {
        setToken(null);
        setUser(null);
        setCounts(ZERO_COUNTS);
      }
      return null;
    }
  }, []);

  const initAuth = useCallback(async () => {
    setLoading(true);
    try {
      const fetchSessionWithRetry = async () => {
        const token = getToken();
        if (!token) return;
        try {
          const data = await api.me();
          setUser(data.user);
          if (data.counts) setCounts(data.counts);
        } catch (err) {
          if (err.status === 401) {
            setToken(null);
            setUser(null);
            setCounts(ZERO_COUNTS);
            return;
          }
          // Retry once in case backend/proxy is momentarily restarting
          await new Promise((r) => setTimeout(r, 450));
          try {
            const retryData = await api.me();
            setUser(retryData.user);
            if (retryData.counts) setCounts(retryData.counts);
          } catch (retryErr) {
            if (retryErr.status === 401) {
              setToken(null);
              setUser(null);
              setCounts(ZERO_COUNTS);
            }
          }
        }
      };

      const [cfg] = await Promise.all([
        api.authConfig().catch(() => null),
        fetchSessionWithRetry()
      ]);

      const envCid = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
      setGoogleClientId(envCid || cfg?.googleClientId || '');
      if (cfg && typeof cfg.sseSupported === 'boolean') {
        setSseSupported(cfg.sseSupported);
      }
    } catch (err) {
      console.error('Auth initialization failed:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Subscribe to Server-Sent Events (SSE) for real-time application live status updates (when supported)
  useEffect(() => {
    const token = getToken();
    if (!user || !token || !sseSupported) return undefined;

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const es = new EventSource(`/api/applications/stream?token=${encodeURIComponent(token)}`);
    eventSourceRef.current = es;

    es.addEventListener('application_updated', (ev) => {
      try {
        const payload = JSON.parse(ev.data);
        setLastLiveEvent({ ...payload, receivedAt: Date.now() });
        refreshMe();
        if (payload.type === 'status_progressed') {
          pushToast({
            tone: 'emerald',
            title: `${payload.company}: ${payload.label}`,
            message: `${payload.jobTitle} status updated live.`
          });
        }
      } catch {
        // Ignore malformed ping
      }
    });

    return () => {
      es.close();
    };
  }, [user?._id, sseSupported, refreshMe, pushToast]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    setToken(res.token);
    setUser(res.user);
    if (res.counts) setCounts(res.counts);
    pushToast({ tone: 'blue', title: `Signed in as ${res.user.name}` });
    return res.user;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    setToken(res.token);
    setUser(res.user);
    if (res.counts) setCounts(res.counts);
    pushToast({ tone: 'emerald', title: `Welcome, ${res.user.name}!` });
    return res.user;
  };

  const googleLogin = async (credential) => {
    const res = await api.googleLogin(credential);
    setToken(res.token);
    setUser(res.user);
    if (res.counts) setCounts(res.counts);
    pushToast({ tone: 'emerald', title: `Signed in with Google as ${res.user.name}` });
    return res.user;
  };

  const logout = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setToken(null);
    setUser(null);
    setCounts(ZERO_COUNTS);
    pushToast({ tone: 'slate', title: 'Signed out' });
  }, [pushToast]);

  const toggleStar = async (jobId) => {
    if (!user) {
      openAuthModal('login');
      pushToast({ tone: 'blue', title: 'Sign in or create an account to star jobs' });
      return false;
    }
    const res = await api.toggleStarJob(jobId);
    setUser((prev) => (prev ? { ...prev, starredJobIds: res.starredJobIds } : prev));
    await refreshMe();
    pushToast({
      tone: res.starred ? 'blue' : 'slate',
      title: res.starred ? 'Job starred & tracked for deadlines' : 'Removed from Starred Jobs'
    });
    return res.starred;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        counts,
        loading,
        toasts,
        pushToast,
        dismissToast,
        lastLiveEvent,
        refreshMe,
        login,
        register,
        googleLogin,
        googleClientId,
        logout,
        toggleStar,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
