import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function GoogleLoginButton({ onSuccess, onError, width = 360 }) {
  const { googleClientId, googleLogin, pushToast } = useAuth();
  const containerRef = useRef(null);
  const [gsiReady, setGsiReady] = useState(Boolean(window.google?.accounts?.id));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (window.google?.accounts?.id) {
      setGsiReady(true);
      return undefined;
    }
    const timer = setInterval(() => {
      if (window.google?.accounts?.id) {
        setGsiReady(true);
        clearInterval(timer);
      }
    }, 250);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!googleClientId || !gsiReady || !containerRef.current) return;

    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: async (response) => {
        if (!response?.credential) return;
        setBusy(true);
        try {
          await googleLogin(response.credential);
          onSuccess?.();
        } catch (err) {
          onError?.(err.message || 'Google Sign-In failed');
          pushToast({ tone: 'slate', title: err.message || 'Google Sign-In failed' });
        } finally {
          setBusy(false);
        }
      }
    });

    containerRef.current.innerHTML = '';
    window.google.accounts.id.renderButton(containerRef.current, {
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text: 'continue_with',
      width: Math.min(width, containerRef.current.offsetWidth || width)
    });
  }, [googleClientId, gsiReady, googleLogin, onSuccess, onError, pushToast, width]);

  if (!googleClientId) {
    return (
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() =>
            onError?.('Google Sign-In needs GOOGLE_CLIENT_ID in server/.env (and restart the server).')
          }
          className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.6 0 9.4-4 9.4-9.5 0-.6-.1-1.1-.2-1.6H12z"
            />
          </svg>
          Continue with Google (Add Client ID to enable)
        </button>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center ${busy ? 'opacity-60 pointer-events-none' : ''}`}>
      <div ref={containerRef} className="w-full flex justify-center min-h-[40px]" />
    </div>
  );
}
