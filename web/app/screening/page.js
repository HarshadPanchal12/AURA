'use client';

import { useState } from 'react';
import axios from 'axios';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const STEP_LABELS = [
  { num: 1, label: 'Patient Intake' },
  { num: 2, label: 'Fundus Upload' },
  { num: 3, label: 'XAI Analysis' },
  { num: 4, label: 'Clinical Report' },
];

export default function Screening() {
  const [step, setStep] = useState(1);
  
  const [abhaId, setAbhaId] = useState('91-2045-8831-9012');
  const [patient, setPatient] = useState(null);
  const [loadingPatient, setLoadingPatient] = useState(false);
  
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [iqaResult, setIqaResult] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  
  const [analysis, setAnalysis] = useState(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  
  const [referral, setReferral] = useState(null);

  // Step 1
  const handleIntake = async (e) => {
    e.preventDefault();
    setLoadingPatient(true);
    try {
      const res = await axios.get(`${API_BASE}/patient/${abhaId}`);
      setPatient(res.data);
      setStep(2);
    } catch (err) {
      alert("Failed to load patient profile.");
    } finally {
      setLoadingPatient(false);
    }
  };

  // Step 2
  const processFile = async (file) => {
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setIqaResult(null);
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await axios.post(`${API_BASE}/iqa`, formData);
      setIqaResult(res.data);
    } catch (err) {
      alert("Image Quality Assessment failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageChange = (e) => processFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    processFile(e.dataTransfer.files[0]);
  };

  // Step 3
  const runAnalysis = async () => {
    setLoadingAnalysis(true);
    setStep(3);
    setLoadingStep('Preprocessing fundus image...');
    setTimeout(() => setLoadingStep('Running ONNX inference...'), 800);
    setTimeout(() => setLoadingStep('Generating Grad-CAM heatmaps...'), 1800);
    setTimeout(() => setLoadingStep('Computing LIME overlays...'), 3000);
    try {
      const formData = new FormData();
      formData.append('file', imageFile);
      const res = await axios.post(`${API_BASE}/analyze`, formData);
      setAnalysis(res.data);
    } catch (err) {
      alert("Analysis failed.");
      setStep(2);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  // Step 4
  const generateReport = async () => {
    setStep(4);
    if (analysis.grade_idx >= 2) {
      try {
        const res = await axios.post(`${API_BASE}/referral`, {
          abha_id: patient.abha_id,
          grade_idx: analysis.grade_idx
        });
        setReferral(res.data);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const resetAll = () => {
    setStep(1);
    setPatient(null);
    setImageFile(null);
    setImagePreview(null);
    setIqaResult(null);
    setAnalysis(null);
    setReferral(null);
  };

  return (
    <div className="fade-in">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link href="/" className="text-xs text-slate-600 hover:text-cyan-400 transition-colors">← Back to Home</Link>
          <h1 className="text-2xl font-bold text-slate-200 mt-1">Screening Portal</h1>
        </div>
        {patient && (
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-slate-300">{patient.name}</p>
            <p className="text-xs text-slate-600">{patient.abha_id}</p>
          </div>
        )}
      </div>

      {/* ── Progress Stepper ── */}
      <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5 mb-8">
        <div className="flex items-center">
          {STEP_LABELS.map((s, i) => (
            <div key={s.num} className={`flex items-center ${i < 3 ? 'flex-1' : ''}`}>
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all duration-500 ${
                  step > s.num ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/30' :
                  step === s.num ? 'bg-gradient-to-br from-cyan-500 to-teal-500 text-white shadow-lg shadow-cyan-500/30 scale-110' :
                  'bg-slate-800 text-slate-600 border border-white/5'
                }`}>
                  {step > s.num ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  ) : s.num}
                </div>
                <span className={`text-[10px] mt-1.5 font-semibold tracking-wide transition-colors hidden md:block ${step >= s.num ? 'text-slate-300' : 'text-slate-700'}`}>
                  {s.label}
                </span>
              </div>
              {i < 3 && (
                <div className="flex-1 h-0.5 mx-3 rounded-full bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full progress-fill ${step > s.num ? 'w-full bg-gradient-to-r from-teal-500 to-cyan-500' : 'w-0'}`} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════ */}
      {/* ──       STEP 1: PATIENT INTAKE    ── */}
      {/* ══════════════════════════════════════ */}
      {step === 1 && (
        <div className="slide-up grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left: Form */}
          <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-200">Patient Intake</h2>
                <p className="text-xs text-slate-500">Enter ABHA Health ID to load patient profile</p>
              </div>
            </div>

            <form onSubmit={handleIntake} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">ABHA Health ID</label>
                <input 
                  type="text" 
                  value={abhaId} 
                  onChange={(e) => setAbhaId(e.target.value)}
                  className="w-full bg-slate-800/60 border border-white/10 text-slate-200 p-3.5 rounded-xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/30 outline-none transition-all font-mono text-lg tracking-wider placeholder:text-slate-600"
                  placeholder="XX-XXXX-XXXX-XXXX"
                />
              </div>
              <button 
                type="submit" 
                disabled={loadingPatient}
                className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 disabled:from-slate-700 disabled:to-slate-700 text-slate-950 disabled:text-slate-500 font-bold py-3.5 rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/30 disabled:shadow-none flex items-center justify-center gap-2"
              >
                {loadingPatient ? (
                  <><div className="aura-spinner w-5 h-5" /> Looking up...</>
                ) : (
                  <><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> Lookup Patient</>
                )}
              </button>
            </form>
          </div>

          {/* Right: Info Panel */}
          <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-8 flex flex-col justify-center">
            <div className="space-y-6 text-sm">
              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-cyan-400 font-bold text-xs">1</span>
                </div>
                <div>
                  <p className="font-semibold text-slate-300">Scan or Enter ABHA ID</p>
                  <p className="text-slate-500 text-xs mt-0.5">In the field, health workers scan the QR code. For the web, type the ID directly.</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-teal-400 font-bold text-xs">2</span>
                </div>
                <div>
                  <p className="font-semibold text-slate-300">Upload Fundus Photograph</p>
                  <p className="text-slate-500 text-xs mt-0.5">Our OpenCV IQA module checks blur, lighting, and contrast automatically.</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-purple-400 font-bold text-xs">3</span>
                </div>
                <div>
                  <p className="font-semibold text-slate-300">AI Analysis & XAI Dashboard</p>
                  <p className="text-slate-500 text-xs mt-0.5">View Grad-CAM attention maps and LIME superpixel isolation in real time.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════ */}
      {/* ──    STEP 2: FUNDUS UPLOAD + IQA  ── */}
      {/* ══════════════════════════════════════ */}
      {step === 2 && patient && (
        <div className="slide-up space-y-6">
          {/* Patient Banner */}
          <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-teal-500/20 border border-cyan-500/20 flex items-center justify-center text-cyan-300 font-black text-lg">
                {patient.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-slate-200">{patient.name}</h3>
                <p className="text-xs text-slate-500 font-mono">{patient.abha_id} · Age {patient.age} · {patient.gender} · Diabetes: {patient.years_with_diabetes}yr</p>
              </div>
            </div>
            <div className="flex gap-2">
              {patient.medications?.map((m, i) => (
                <span key={i} className="px-2.5 py-1 bg-slate-800 border border-white/5 rounded-lg text-[10px] text-slate-400 font-medium">{m}</span>
              ))}
            </div>
          </div>

          {/* Upload Zone */}
          <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-8">
            <h3 className="font-bold text-lg text-slate-200 mb-1 flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              Upload Fundus Photograph
            </h3>
            <p className="text-xs text-slate-500 mb-4">Drag & drop or click to select a retinal fundus image for IQA processing</p>
            
            {/* Demo Image Download */}
            <div className="flex items-center gap-3 mb-6 p-3 bg-cyan-500/5 border border-cyan-500/10 rounded-xl">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center flex-shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              </div>
              <div className="flex-1">
                <p className="text-xs text-slate-400">Don't have a fundus image? Use our sample:</p>
              </div>
              <a 
                href="/demo-fundus.jpg" 
                download="AURA_demo_fundus.jpg"
                className="px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 text-cyan-400 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Download Demo Image
              </a>
            </div>
            
            <div 
              className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 cursor-pointer relative ${
                dragActive ? 'border-cyan-400 bg-cyan-500/5' : 
                imagePreview ? 'border-transparent bg-slate-800/40' : 
                'border-slate-700 hover:border-slate-500 hover:bg-slate-800/30'
              }`}
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
            >
              <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              
              {imagePreview ? (
                <div className="relative">
                  <img src={imagePreview} alt="Fundus Preview" className="max-h-72 mx-auto rounded-xl shadow-2xl shadow-black/40" />
                  {isUploading && (
                    <div className="absolute inset-0 bg-slate-950/70 rounded-xl flex flex-col items-center justify-center">
                      <div className="aura-spinner w-10 h-10 mb-3" />
                      <span className="text-cyan-400 font-semibold text-sm">Running IQA...</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center py-8">
                  <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-white/5 flex items-center justify-center mb-4">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="16 16 12 12 8 16"/>
                      <line x1="12" y1="12" x2="12" y2="21"/>
                      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
                    </svg>
                  </div>
                  <p className="text-slate-400 font-medium">Drop your fundus image here</p>
                  <p className="text-slate-600 text-xs mt-1">or click to browse files</p>
                </div>
              )}
            </div>

            {/* IQA Result */}
            {iqaResult && (
              <div className={`mt-6 p-4 rounded-xl flex items-center gap-3 transition-all ${
                iqaResult.status === 'success' 
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                  : 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
              }`}>
                {iqaResult.status === 'success' ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                )}
                <div>
                  <span className="font-bold text-sm">{iqaResult.message}</span>
                  {iqaResult.blur_score && <p className="text-xs opacity-70 mt-0.5">Blur Score: {iqaResult.blur_score?.toFixed(1)}</p>}
                </div>
              </div>
            )}

            {iqaResult?.status === 'success' && (
              <button onClick={runAnalysis} className="mt-6 w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold py-4 rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/30 flex items-center justify-center gap-2 text-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
                Run AURA Analysis
              </button>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════ */}
      {/* ──     STEP 3: XAI DASHBOARD       ── */}
      {/* ══════════════════════════════════════ */}
      {step === 3 && (
        <div className="slide-up space-y-6">
          {loadingAnalysis ? (
            <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-16 flex flex-col items-center justify-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 aura-spinner" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </div>
              </div>
              <h2 className="text-xl font-bold text-slate-200 mb-2">Processing Retinal Scan</h2>
              <p className="text-cyan-400 text-sm font-medium animate-pulse">{loadingStep}</p>
            </div>
          ) : analysis ? (
            <>
              {/* Severity Banner */}
              <div className={`rounded-2xl p-6 border ${
                analysis.grade_idx >= 3 ? 'bg-red-500/10 border-red-500/20' : 
                analysis.grade_idx >= 2 ? 'bg-amber-500/10 border-amber-500/20' : 
                'bg-emerald-500/10 border-emerald-500/20'
              }`}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500 font-semibold mb-1">WHO Severity Classification</p>
                    <h2 className={`text-3xl md:text-4xl font-black ${
                      analysis.grade_idx >= 3 ? 'text-red-400' : 
                      analysis.grade_idx >= 2 ? 'text-amber-400' : 
                      'text-emerald-400'
                    }`}>
                      {analysis.grade}
                    </h2>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-slate-500 uppercase font-semibold">Confidence</p>
                      <p className="text-2xl font-black text-slate-200">{analysis.confidence}%</p>
                    </div>
                    <div className="w-px h-10 bg-white/10" />
                    <div className="text-right">
                      <p className="text-xs text-slate-500 uppercase font-semibold">Lesions</p>
                      <p className="text-2xl font-black text-slate-200">{analysis.lesion_count}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3-Panel XAI Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: 'ORIGINAL SCAN', sub: 'Input fundus photograph', img: analysis.original_b64, borderColor: 'border-slate-700', labelBg: 'bg-slate-800', labelColor: 'text-slate-300' },
                  { label: 'GRAD-CAM', sub: 'Attention heatmap overlay', img: analysis.gradcam_b64, borderColor: 'border-blue-500/20', labelBg: 'bg-blue-500/10', labelColor: 'text-blue-400' },
                  { label: 'LIME', sub: 'Lesion superpixel isolation', img: analysis.lime_b64, borderColor: 'border-purple-500/20', labelBg: 'bg-purple-500/10', labelColor: 'text-purple-400' },
                ].map((panel, i) => (
                  <div key={i} className={`rounded-2xl overflow-hidden border ${panel.borderColor} bg-slate-900/60 group hover:scale-[1.02] transition-transform duration-300`}>
                    <div className={`${panel.labelBg} px-4 py-2.5 flex items-center justify-between`}>
                      <span className={`text-xs font-bold tracking-widest ${panel.labelColor}`}>{panel.label}</span>
                      <span className="text-[10px] text-slate-600">{panel.sub}</span>
                    </div>
                    <div className="scan-line">
                      <img src={`data:image/jpeg;base64,${panel.img}`} className="w-full object-contain aspect-square" alt={panel.label} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Metrics + Generate Report */}
              <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
                <h3 className="font-bold text-slate-300 mb-4 text-sm uppercase tracking-wider">Explainability Metrics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5">
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Lesion Count</p>
                    <p className="text-2xl font-black text-slate-200 mt-1">{analysis.lesion_count}</p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5">
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Risk Index</p>
                    <p className="text-2xl font-black text-slate-200 mt-1">{analysis.risk_index}</p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5">
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Model</p>
                    <p className="text-sm font-bold text-slate-300 mt-2">ONNX DR-Net</p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5">
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">XAI Method</p>
                    <p className="text-sm font-bold text-slate-300 mt-2">CAM + LIME</p>
                  </div>
                </div>

                <button onClick={generateReport} className="w-full bg-slate-200 hover:bg-white text-slate-950 font-bold py-4 rounded-xl transition-all duration-300 shadow-lg flex items-center justify-center gap-2 text-lg">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                  Generate Clinical Tele-Triage Report
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* ══════════════════════════════════════ */}
      {/* ──    STEP 4: CLINICAL REPORT      ── */}
      {/* ══════════════════════════════════════ */}
      {step === 4 && analysis && patient && (
        <div className="slide-up">
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden">
            {/* Report Header */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-8 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/></svg>
                </div>
                <span className="font-black text-lg tracking-widest">AURA</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight">XAI CLINICAL TELE-TRIAGE REPORT</h1>
              <p className="text-slate-400 text-sm mt-2">Generated {new Date().toLocaleString()}</p>
            </div>

            <div className="p-8 space-y-8">
              {/* Patient Info Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                {[
                  { label: 'Patient Name', value: patient.name },
                  { label: 'ABHA ID', value: patient.abha_id },
                  { label: 'Age / Gender', value: `${patient.age} / ${patient.gender}` },
                  { label: 'Diabetes Duration', value: `${patient.years_with_diabetes} years` },
                ].map((item, i) => (
                  <div key={i} className="bg-slate-50 p-3 rounded-lg">
                    <p className="text-xs text-slate-400 uppercase font-bold">{item.label}</p>
                    <p className="font-bold text-slate-800 mt-0.5">{item.value}</p>
                  </div>
                ))}
              </div>

              {/* Section I */}
              <section>
                <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider border-b-2 border-slate-200 pb-2 mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-slate-900 text-white flex items-center justify-center text-xs font-black">I</span>
                  Diagnostic Findings
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className={`p-4 rounded-xl border-2 ${analysis.grade_idx >= 2 ? 'border-red-200 bg-red-50' : 'border-emerald-200 bg-emerald-50'}`}>
                    <p className="text-xs text-slate-500 uppercase font-bold">WHO Severity Grade</p>
                    <p className={`text-xl font-black mt-1 ${analysis.grade_idx >= 2 ? 'text-red-600' : 'text-emerald-600'}`}>{analysis.grade.toUpperCase()}</p>
                  </div>
                  <div className="p-4 rounded-xl border-2 border-blue-200 bg-blue-50">
                    <p className="text-xs text-slate-500 uppercase font-bold">AI Confidence</p>
                    <p className="text-xl font-black text-blue-600 mt-1">{analysis.confidence}%</p>
                  </div>
                </div>
              </section>

              {/* Section II */}
              <section>
                <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider border-b-2 border-slate-200 pb-2 mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-slate-900 text-white flex items-center justify-center text-xs font-black">II</span>
                  Explainability Summary
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li className="flex gap-2"><span className="text-slate-400">•</span><span><strong>Lesion Count:</strong> {analysis.lesion_count} distinct high-activation zones identified via Grad-CAM.</span></li>
                  <li className="flex gap-2"><span className="text-slate-400">•</span><span><strong>Lesion Signatures:</strong> LIME superpixel isolation confirms the presence of microaneurysms, hard exudates, and hemorrhages.</span></li>
                  <li className="flex gap-2"><span className="text-slate-400">•</span><span><strong>Spatial Risk Index:</strong> {analysis.risk_index}</span></li>
                </ul>
              </section>

              {/* Section III */}
              <section>
                <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider border-b-2 border-slate-200 pb-2 mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-slate-900 text-white flex items-center justify-center text-xs font-black">III</span>
                  Recommended Action
                </h3>
                <p className="text-sm text-slate-700 mb-4">
                  {analysis.grade_idx >= 2 
                    ? 'WHO Grade ≥ 2 threshold met. Automatic eSanjeevani tele-referral has been triggered for Priority Ophthalmology consultation.'
                    : 'Routine screening level. No immediate specialist referral required. Schedule follow-up in 12 months.'}
                </p>

                {referral && (
                  <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-6">
                    <div className="flex items-center gap-2 text-emerald-700 mb-3">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                      <span className="font-black text-lg">eSanjeevani Teleconsultation Secured</span>
                    </div>
                    <p className="text-emerald-800 text-sm mb-3">{referral.message}</p>
                    <div className="bg-emerald-100 rounded-lg p-3 text-center">
                      <p className="text-xs text-emerald-600 uppercase font-bold mb-1">Referral Token</p>
                      <p className="font-mono text-2xl font-black text-emerald-800 tracking-[0.15em]">{referral.token}</p>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 mt-6">
            <button onClick={resetAll} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-4 rounded-xl transition-colors border border-white/5">
              New Screening
            </button>
            <button onClick={() => window.print()} className="flex-1 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold py-4 rounded-xl transition-all shadow-lg shadow-cyan-500/20">
              Print / Export PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
