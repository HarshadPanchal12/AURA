import './globals.css';

export const metadata = {
  title: 'AURA — Diabetic Retinopathy Edge-AI',
  description: 'Autonomous Retinal Understanding & Analysis. AI-powered clinical triage for rural health workers.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="antialiased">
      <body className="bg-slate-950 min-h-screen medical-pattern text-white">
        {/* Top Navigation */}
        <nav className="sticky top-0 z-50 border-b border-white/5" style={{ background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(16px)' }}>
          <div className="max-w-6xl mx-auto px-6 py-3 flex justify-between items-center">
            <a href="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-shadow">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3"/>
                  <circle cx="12" cy="12" r="9"/>
                  <line x1="12" y1="1" x2="12" y2="4"/>
                  <line x1="12" y1="20" x2="12" y2="23"/>
                  <line x1="1" y1="12" x2="4" y2="12"/>
                  <line x1="20" y1="12" x2="23" y2="12"/>
                </svg>
              </div>
              <div>
                <span className="text-lg font-extrabold tracking-wider bg-gradient-to-r from-cyan-300 to-teal-300 bg-clip-text text-transparent">AURA</span>
                <span className="text-[10px] text-slate-500 block leading-none -mt-0.5 font-medium tracking-widest">EDGE-AI DIAGNOSTICS</span>
              </div>
            </a>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                BACKEND ACTIVE
              </span>
              <span className="text-slate-500 hidden md:inline">v2.0</span>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-6 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-white/5 mt-20">
          <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-600">
            <span>© 2026 AURA Diagnostics — Autonomous Retinal Understanding & Analysis</span>
            <span>Built for India's National Health Mission</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
