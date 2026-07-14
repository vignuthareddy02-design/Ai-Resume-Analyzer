import React, { useState, useEffect } from "react";
import { AppState, AppLanguage, UserRole, Candidate, Job } from "./types";
import { translations } from "./translations";
import Dashboard from "./components/Dashboard";
import JobsList from "./components/JobsList";
import CandidatesList from "./components/CandidatesList";
import CandidateDetails from "./components/CandidateDetails";
import IntegrationsGDPR from "./components/IntegrationsGDPR";
import {
  ShieldAlert,
  Building2,
  UserCheck,
  Languages,
  Compass,
  Layers,
  Users,
  FileCheck,
  CheckCircle,
  HelpCircle
} from "lucide-react";

export default function App() {
  const [language, setLanguage] = useState<AppLanguage>("en");
  const [view, setView] = useState<"dashboard" | "jobs" | "candidates" | "integrations">("dashboard");
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [selectedJobFilter, setSelectedJobFilter] = useState<string>("all");
  
  // App state
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<AppState>({
    users: [],
    currentUserId: "",
    jobs: [],
    candidates: [],
    notifications: [],
    chatMessages: [],
    integrationLogs: []
  });

  // Current simulation user details
  const currentUser = state.users.find(u => u.id === state.currentUserId) || {
    id: "guest",
    name: "System Guest",
    email: "guest@aihire.global",
    role: "recruiter" as UserRole,
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150"
  };

  const t = translations[language];

  // Fetch full state from server
  const fetchState = async (silently = false) => {
    if (!silently) setLoading(true);
    try {
      const response = await fetch("/api/state");
      if (!response.ok) {
        throw new Error("Failed to load application registry state.");
      }
      const data = await response.json();
      setState(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected network error occurred.");
    } finally {
      if (!silently) setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
    
    // Set up a liveness check every 6 seconds for candidate manager chat synchronization
    const timer = setInterval(() => {
      fetchState(true);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // API Handlers

  const handleSwitchUserRole = async (userId: string) => {
    try {
      const res = await fetch("/api/user/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddJob = async (jobData: any) => {
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jobData)
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateStatus = async (candidateId: string, status: string, noteText?: string) => {
    try {
      const res = await fetch(`/api/candidates/${candidateId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, noteText })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddNote = async (candidateId: string, text: string) => {
    try {
      const res = await fetch(`/api/candidates/${candidateId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendMessage = async (text: string) => {
    try {
      const res = await fetch("/api/collaboration/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleImportCandidate = async (importData: any) => {
    try {
      const res = await fetch("/api/candidates/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(importData)
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCandidate = async (candidateId: string) => {
    try {
      const res = await fetch(`/api/candidates/${candidateId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        await fetchState();
        setSelectedCandidateId(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportGDPR = async (candidateId: string) => {
    try {
      const res = await fetch("/api/gdpr/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId })
      });
      if (res.ok) {
        const payload = await res.json();
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2));
        const downloadAnchor = document.createElement("a");
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `GDPR_Article_15_Export_Cand_${candidateId}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        document.body.removeChild(downloadAnchor);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleScreenCandidate = async (candidateId: string) => {
    const res = await fetch(`/api/candidates/${candidateId}/screen`, {
      method: "POST"
    });
    if (res.ok) {
      await fetchState();
    } else {
      const errPayload = await res.json();
      alert(`Screening Failed: ${errPayload.error || "Please verify API key and configurations."}`);
    }
  };

  // Build a job candidate counts map
  const roleCountMap: Record<string, number> = {};
  state.candidates.forEach(c => {
    roleCountMap[c.jobId] = (roleCountMap[c.jobId] || 0) + 1;
  });

  const activeCandidate = state.candidates.find(c => c.id === selectedCandidateId);
  const activeCandidateJob = activeCandidate ? state.jobs.find(j => j.id === activeCandidate.jobId) : undefined;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans" id="app-root-shell">
      
      {/* Top Header Controls bar */}
      <header className="bg-white border-b border-slate-100 py-3.5 px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4 sticky top-0 z-50 shadow-sm/50">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-extrabold shadow-md shadow-indigo-600/20">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-black text-slate-900 tracking-tight text-sm md:text-base flex items-center gap-1.5">
              <span>{t.appName}</span>
              <span className="bg-indigo-50 text-indigo-700 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">AI Vetted</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">Hiring Performance & GDPR Screening Console</p>
          </div>
        </div>

        {/* Global Selectors */}
        <div className="flex flex-wrap items-center gap-4">
          
          {/* Language Selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/50">
            <Languages className="w-4 h-4 text-slate-400" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as AppLanguage)}
              className="bg-transparent text-xs text-slate-600 font-semibold outline-none cursor-pointer"
            >
              <option value="en">English (EN)</option>
              <option value="es">Español (ES)</option>
              <option value="fr">Français (FR)</option>
              <option value="de">Deutsch (DE)</option>
              <option value="ja">日本語 (JA)</option>
              <option value="zh">中文 (ZH)</option>
            </select>
          </div>

          {/* User Role Switching simulation */}
          <div className="flex items-center gap-2 bg-indigo-50/50 px-3.5 py-1.5 rounded-xl border border-indigo-100/30">
            <UserCheck className="w-4 h-4 text-indigo-600" />
            <div className="flex flex-col">
              <span className="text-[9px] text-indigo-500 font-bold uppercase tracking-wider">{t.activeRole}</span>
              <select
                value={state.currentUserId}
                onChange={(e) => handleSwitchUserRole(e.target.value)}
                className="bg-transparent text-xs text-indigo-900 font-bold outline-none cursor-pointer"
              >
                {state.users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({t[u.role] || u.role})
                  </option>
                ))}
              </select>
            </div>
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-7 h-7 rounded-full border border-indigo-200/50 object-cover ml-1 shrink-0"
              referrerPolicy="no-referrer"
            />
          </div>

        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200/60 pb-1">
          <nav className="flex space-x-1.5">
            <button
              onClick={() => { setSelectedCandidateId(null); setView("dashboard"); }}
              className={`px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${view === "dashboard" && !selectedCandidateId ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-800"}`}
            >
              <Compass className="w-4 h-4" />
              <span>{t.dashboard}</span>
            </button>

            <button
              onClick={() => { setSelectedCandidateId(null); setView("jobs"); }}
              className={`px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${view === "jobs" && !selectedCandidateId ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-800"}`}
            >
              <Building2 className="w-4 h-4" />
              <span>{t.jobRoles}</span>
            </button>

            <button
              onClick={() => { setSelectedCandidateId(null); setView("candidates"); }}
              className={`px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${view === "candidates" && !selectedCandidateId ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-800"}`}
            >
              <Users className="w-4 h-4" />
              <span>{t.candidates}</span>
            </button>

            <button
              onClick={() => { setSelectedCandidateId(null); setView("integrations"); }}
              className={`px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${view === "integrations" && !selectedCandidateId ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-800"}`}
            >
              <Layers className="w-4 h-4" />
              <span>{t.integrationsGdpr}</span>
            </button>
          </nav>
          
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 font-semibold bg-white px-3 py-1.5 rounded-lg border border-slate-100">
            <ShieldAlert className="w-3.5 h-3.5 text-indigo-600" />
            <span>GDPR Active</span>
          </div>
        </div>

        {/* Global Loading or Error Screen */}
        {loading ? (
          <div className="bg-white p-16 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-4">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400 font-medium">Fetching secure recruitment state...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 p-8 rounded-2xl border border-red-100 flex flex-col items-center space-y-3">
            <ShieldAlert className="w-8 h-8 text-red-500" />
            <h4 className="font-bold text-red-800">Connection Error</h4>
            <p className="text-xs text-red-600 text-center max-w-md">{error}</p>
            <button
              onClick={() => fetchState()}
              className="px-4 py-2 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        ) : selectedCandidateId && activeCandidate ? (
          /* Render Detailed Candidate Evaluation Drawer View */
          <CandidateDetails
            candidateId={selectedCandidateId}
            candidate={activeCandidate}
            job={activeCandidateJob}
            currentUserRole={currentUser.role}
            currentUserName={currentUser.name}
            onScreenCandidate={handleScreenCandidate}
            onUpdateStatus={handleUpdateStatus}
            onAddNote={handleAddNote}
            onDeleteCandidate={handleDeleteCandidate}
            onExportGDPR={handleExportGDPR}
            onBack={() => setSelectedCandidateId(null)}
            language={language}
            t={t}
            notifications={state.notifications}
          />
        ) : (
          /* Render View based on Tab state */
          <div>
            {view === "dashboard" && (
              <Dashboard
                state={state}
                onSendMessage={handleSendMessage}
                language={language}
                t={t}
                setView={setView}
              />
            )}

            {view === "jobs" && (
              <JobsList
                jobs={state.jobs}
                roleCountMap={roleCountMap}
                onAddJob={handleAddJob}
                onDeleteJob={handleDeleteJob}
                onSelectJob={(jobId) => {
                  setSelectedJobFilter(jobId);
                  setView("candidates");
                }}
                language={language}
                userRole={currentUser.role}
                t={t}
              />
            )}

            {view === "candidates" && (
              <CandidatesList
                candidates={state.candidates}
                jobs={state.jobs}
                onImportCandidate={handleImportCandidate}
                onSelectCandidate={(id) => setSelectedCandidateId(id)}
                selectedJobFilter={selectedJobFilter}
                setSelectedJobFilter={setSelectedJobFilter}
                language={language}
                userRole={currentUser.role}
                t={t}
              />
            )}

            {view === "integrations" && (
              <IntegrationsGDPR
                state={state}
                language={language}
                userRole={currentUser.role}
                t={t}
                onExportGDPR={handleExportGDPR}
                onDeleteCandidate={handleDeleteCandidate}
              />
            )}
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="py-8 text-center text-xs text-slate-400 border-t border-slate-200/40 bg-white mt-12 space-y-1">
        <p className="font-medium">© 2026 AI Resume Analyzer Platform. All rights reserved.</p>
        <p className="text-[10px] font-mono">GDPR Articles 12, 13, 15 & 17 Compliant Database Sandboxing</p>
      </footer>
    </div>
  );
}
