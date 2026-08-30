import Link from 'next/link';

export default function Home() {
  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 text-center overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />
        
        {/* Animated eye icon */}
        <div className="relative inline-block mb-8">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-teal-500/20 border border-cyan-500/20 flex items-center justify-center mx-auto glow-ring">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="url(#eyeGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <defs>
                <linearGradient id="eyeGrad" x1="0" y1="0" x2="24" y2="24">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#14b8a6" />
                </linearGradient>
              </defs>
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </div>
        </div>

        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6">
          <span className="bg-gradient-to-r from-cyan-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">AURA</span>
          <span className="block text-2xl md:text-3xl font-medium text-slate-400 mt-3 tracking-wide">Diabetic Retinopathy Edge-AI</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed mb-12">
          Autonomous clinical screening powered by <span className="text-cyan-400 font-semibold">Grad-CAM</span> and <span className="text-teal-400 font-semibold">LIME</span> Explainable AI. 
          Designed for India's rural health workers under the National Health Mission.
        </p>

        <Link 
          href="/screening"
          className="inline-flex items-center gap-3 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold py-4 px-10 rounded-xl text-lg shadow-2xl shadow-cyan-500/20 hover:shadow-cyan-400/30 transition-all duration-300 hover:-translate-y-0.5"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
          Launch Screening Portal
        </Link>
      </section>

      {/* Feature Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-20">
        {[
          {
            icon: (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
            ),
            title: "ONNX Edge Inference",
            desc: "Sub-second DR severity grading at the point of care. No cloud dependency.",
            color: "cyan"
          },
          {
            icon: (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            ),
            title: "ABHA Integrated",
            desc: "Seamless eSanjeevani tele-referrals for high-risk patients across India.",
            color: "teal"
          },
          {
            icon: (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            ),
            title: "3-Panel XAI View",
            desc: "Grad-CAM attention maps + LIME lesion isolation for full clinical explainability.",
            color: "purple"
          },
        ].map((feature, i) => (
          <div 
            key={i} 
            className="group relative bg-slate-900/60 border border-white/5 rounded-2xl p-6 hover:border-cyan-500/20 transition-all duration-500 hover:-translate-y-1"
            style={{ animationDelay: `${i * 0.15}s` }}
          >
            <div className={`w-12 h-12 rounded-xl bg-${feature.color}-500/10 border border-${feature.color}-500/20 flex items-center justify-center text-${feature.color}-400 mb-4 group-hover:scale-110 transition-transform duration-300`}>
              {feature.icon}
            </div>
            <h3 className="text-lg font-bold text-slate-200 mb-2">{feature.title}</h3>
            <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
          </div>
        ))}
      </section>

      {/* Tech Stack */}
      <section className="text-center mb-12">
        <p className="text-xs uppercase tracking-[0.25em] text-slate-600 mb-4 font-semibold">Tech Stack</p>
        <div className="flex flex-wrap justify-center gap-3">
          {["Next.js", "React", "FastAPI", "ONNX Runtime", "OpenCV", "TailwindCSS"].map((tech) => (
            <span key={tech} className="px-4 py-1.5 bg-slate-800/50 border border-white/5 rounded-full text-xs text-slate-400 font-medium">
              {tech}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
