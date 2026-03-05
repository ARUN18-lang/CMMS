import { ReactNode, useEffect, useState } from 'react';

interface LayoutProps {
  sidebar: ReactNode;
  mainContent: ReactNode;
  chat?: ReactNode;
}

export default function Layout({ sidebar, mainContent, chat }: LayoutProps) {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
  });
  const [useAltFont, setUseAltFont] = useState<boolean>(() => {
    return localStorage.getItem('altFont') === 'true';
  });
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('theme-light', theme === 'light');
    root.classList.toggle('theme-dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const handler = () => setChatOpen(true);
    window.addEventListener('open-chat-drawer', handler as EventListener);
    return () => window.removeEventListener('open-chat-drawer', handler as EventListener);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('alt-font', useAltFont);
    localStorage.setItem('altFont', String(useAltFont));
  }, [useAltFont]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <header className="border-b px-6 py-4 shadow-lg" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-color)' }}>
            CNC Servo Motor Real-Time Monitoring & Defect Detection System
          </h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setUseAltFont((s) => !s)}
              className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 text-sm"
              title="Toggle alternate font"
            >
              Font
            </button>

            {/* explicit icon choices for black/white background */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTheme('dark')}
                aria-label="Set background black"
                className="w-6 h-6 rounded border"
                style={{ backgroundColor: '#000' }}
              />
              <button
                onClick={() => setTheme('light')}
                aria-label="Set background white"
                className="w-6 h-6 rounded border"
                style={{ backgroundColor: '#fff' }}
              />
            </div>

            <button
              onClick={() => setChatOpen((s) => !s)}
              className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 text-sm"
              title="Open Chat"
            >
              Chat
            </button>
          </div>
        </div>
      </header>
      <div className="flex h-[calc(100vh-73px)]">
        <aside className="w-[30%] overflow-y-auto border-r" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'rgba(255,255,255,0.04)' }}>
          {sidebar}
        </aside>
        <main className="w-[70%] overflow-y-auto" style={{ backgroundColor: 'var(--bg-color)' }}>
          {mainContent}
        </main>

        {/* Chat drawer overlay */}
        {chat && (
          <div className={`fixed top-0 right-0 h-full transition-transform ${chatOpen ? 'translate-x-0' : 'translate-x-full'}`} style={{ width: '30%', zIndex: 50 }}>
            <div style={{ height: '100%', backgroundColor: 'var(--bg-color)', color: 'var(--text-color)', boxShadow: '-10px 0 30px rgba(0,0,0,0.4)', overflowY: 'auto' }}>
              <div className="p-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                <div className="flex items-center justify-between">
                  <div className="font-semibold">Chat</div>
                  <button onClick={() => setChatOpen(false)} className="px-2 py-1 bg-gray-700 rounded">Close</button>
                </div>
              </div>
              <div style={{ height: 'calc(100% - 56px)' }}>
                {chat}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
