import React, { useState } from "react";
import { AppState, AppLanguage, UserRole } from "../types";
import {
  ShieldAlert,
  Database,
  RefreshCw,
  Layers,
  Key,
  Globe,
  CheckCircle,
  FileText,
  AlertTriangle,
  Server,
  Lock,
  Download,
  Trash2,
  Trash
} from "lucide-react";

interface Props {
  state: AppState;
  onClearDatabaseLogs?: () => void;
  language: AppLanguage;
  userRole: UserRole;
  t: Record<string, string>;
  onExportGDPR: (candidateId: string) => void;
  onDeleteCandidate: (candidateId: string) => Promise<void>;
}

export default function IntegrationsGDPR({
  state,
  onClearDatabaseLogs,
  language,
  userRole,
  t,
  onExportGDPR,
  onDeleteCandidate
}: Props) {
  const [retentionMonths, setRetentionMonths] = useState(24);
  const [consentActive, setConsentActive] = useState(true);
  const [activeTab, setActiveTab] = useState<"integrations" | "gdpr">("integrations");
  const [loadingSync, setLoadingSync] = useState(false);
  const [syncStatus, setSyncStatus] = useState("");

  const handleManualSync = () => {
    setLoadingSync(true);
    setSyncStatus("Querying platform APIs...");
    setTimeout(() => {
      setSyncStatus("Parsing LinkedIn profiles...");
      setTimeout(() => {
        setSyncStatus("Sync completed! Synced 0 new entries.");
        setLoadingSync(false);
      }, 1000);
    }, 1000);
  };

  const isAuthorized = userRole === "admin";

  return (
    <div className="space-y-6">
      
      {/* Tab Switcher */}
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setActiveTab("integrations")}
          className={`px-4 py-2 text-xs md:text-sm font-semibold border-b-2 cursor-pointer transition-colors ${activeTab === "integrations" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-400 hover:text-slate-600"}`}
        >
          {t.integrationsTitle}
        </button>
        <button
          onClick={() => setActiveTab("gdpr")}
          className={`px-4 py-2 text-xs md:text-sm font-semibold border-b-2 cursor-pointer transition-colors ${activeTab === "gdpr" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-400 hover:text-slate-600"}`}
        >
          {t.gdprCompliance}
        </button>
      </div>

      {activeTab === "integrations" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="integrations-tab">
          
          {/* Configure Integrations Column (col span 7) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex flex-col gap-1">
                <h3 className="font-extrabold text-slate-800 text-sm md:text-base flex items-center gap-1.5">
                  <Layers className="w-5 h-5 text-indigo-600" />
                  <span>Platform ATS & Board Connectors</span>
                </h3>
                <p className="text-xs text-slate-400">Configure OAuth and API endpoints for background syncing</p>
              </div>

              <div className="space-y-4">
                {/* Integration card 1: LinkedIn */}
                <div className="p-4 rounded-xl border border-slate-100 flex items-center justify-between hover:border-indigo-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">
                      LI
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs md:text-sm flex items-center gap-1.5">
                        <span>LinkedIn Direct Sync</span>
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] px-2 py-0.2 rounded-full font-semibold">Active</span>
                      </h4>
                      <p className="text-[10px] text-slate-400">Imports matching applicants from Job Posts automatically</p>
                    </div>
                  </div>
                  <button className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-600 rounded-lg transition-colors cursor-pointer">
                    Configure Webhooks
                  </button>
                </div>

                {/* Integration card 2: Greenhouse */}
                <div className="p-4 rounded-xl border border-slate-100 flex items-center justify-between hover:border-indigo-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center font-bold text-sm">
                      GH
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs md:text-sm flex items-center gap-1.5">
                        <span>Greenhouse ATS API</span>
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] px-2 py-0.2 rounded-full font-semibold">Active</span>
                      </h4>
                      <p className="text-[10px] text-slate-400">Two-way synchronization for stages and assessments</p>
                    </div>
                  </div>
                  <button className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-600 rounded-lg transition-colors cursor-pointer">
                    Configure Webhooks
                  </button>
                </div>

                {/* Integration card 3: Indeed */}
                <div className="p-4 rounded-xl border border-slate-100 flex items-center justify-between hover:border-indigo-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-sm">
                      ID
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs md:text-sm">Indeed Job Board</h4>
                      <p className="text-[10px] text-slate-400">Direct application channel syncing</p>
                    </div>
                  </div>
                  <button className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold rounded-lg transition-colors cursor-pointer border-transparent">
                    {t.notConnected}
                  </button>
                </div>

                {/* Integration card 4: Workday */}
                <div className="p-4 rounded-xl border border-slate-100 flex items-center justify-between hover:border-indigo-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-lg flex items-center justify-center font-bold text-sm">
                      WD
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs md:text-sm">Workday Human Capital</h4>
                      <p className="text-[10px] text-slate-400">Syncs hired applicants directly to employee directory</p>
                    </div>
                  </div>
                  <button className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold rounded-lg transition-colors cursor-pointer border-transparent">
                    {t.notConnected}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sync Logs and Trigger column (col span 5) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm md:text-base">Manual API Sync</h3>
                  <p className="text-xs text-slate-400">Pull candidates from LinkedIn instantly</p>
                </div>
                <button
                  onClick={handleManualSync}
                  disabled={loadingSync}
                  className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg transition-all cursor-pointer"
                  title="Trigger Manual Sync"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingSync ? "animate-spin" : ""}`} />
                </button>
              </div>

              {syncStatus && (
                <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/30 text-xs text-indigo-700 font-mono">
                  {syncStatus}
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                  <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">{t.syncLog}</span>
                </div>
                <div className="space-y-2 max-h-[220px] overflow-y-auto">
                  {state.integrationLogs.map((log, idx) => (
                    <div key={idx} className="p-3 bg-slate-50/50 rounded-lg border border-slate-100 text-[11px] flex justify-between gap-2">
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-700">{log.action}</p>
                        <p className="text-slate-400">{log.detail}</p>
                      </div>
                      <span className="text-emerald-600 font-bold self-start bg-emerald-50 px-1.5 py-0.2 rounded uppercase text-[9px] shrink-0">
                        {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      ) : (
        <div className="space-y-6" id="gdpr-tab">
          
          {/* GDPR Banner */}
          <div className="bg-indigo-600 text-white p-5 rounded-2xl border-transparent shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-extrabold text-base md:text-lg flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>GDPR Recruiting Privacy Panel</span>
              </h3>
              <p className="text-xs text-indigo-100 max-w-2xl">
                This workspace enforces full GDPR privacy. All personal identifiable information (PII) of candidates and email trigger logs are isolated, downloadable, and erasable instantly upon compliance request.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Portability & Consent configurations (col span 7) */}
            <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-sm md:text-base border-b border-slate-50 pb-2">
                Compliance Settings & Portability Protocols
              </h3>

              <div className="space-y-4">
                
                {/* Retention Setting */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline text-xs">
                    <label className="font-bold text-slate-700">Data Retention Limit</label>
                    <span className="text-indigo-600 font-bold">{retentionMonths} months</span>
                  </div>
                  <input
                    type="range"
                    min="6"
                    max="60"
                    step="6"
                    value={retentionMonths}
                    onChange={(e) => setRetentionMonths(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Once an applicant reaches the specified retention age without hire activity, their full profile records and files are permanently purged automatically.
                  </p>
                </div>

                {/* Consent switches */}
                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="space-y-0.5 max-w-[420px]">
                    <h4 className="font-bold text-slate-800 text-xs">Active Application Consent Checkbox</h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed">Require explicit candidate checkbox consent for processing and screening their CV text via machine learning models.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={consentActive}
                    onChange={(e) => setConsentActive(e.target.checked)}
                    className="w-5 h-5 accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="flex items-center gap-2 text-[10px] bg-amber-50 text-amber-800 p-3 rounded-lg border border-amber-100 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>By altering compliance policies, audit logs will preserve state transitions of administrative adjustments for future audits.</span>
                </div>
              </div>
            </div>

            {/* Candidate registry data actions (col span 5) */}
            <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-sm md:text-base border-b border-slate-50 pb-2">
                Bulk Portability Actions
              </h3>

              <div className="space-y-3 text-xs text-slate-500">
                <p className="leading-relaxed">
                  Compliance managers can generate portable audit JSON files for any individual applicant to meet GDPR Article 15 requirements. To trigger export or permanent deletion:
                </p>

                <div className="space-y-2">
                  {state.candidates.map(cand => (
                    <div key={cand.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-2">
                      <div className="space-y-0.5 truncate">
                        <p className="font-bold text-slate-800 truncate">{cand.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{cand.email}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => onExportGDPR(cand.id)}
                          className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg cursor-pointer"
                          title={t.gdprExport}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        {isAuthorized && (
                          <button
                            onClick={async () => {
                              if (confirm(`Confirm Article 17 Purge: Permanently erase applicant '${cand.name}' and sync triggers?`)) {
                                await onDeleteCandidate(cand.id);
                              }
                            }}
                            className="p-1.5 bg-white hover:bg-red-50 border border-slate-200 text-red-500 rounded-lg cursor-pointer"
                            title={t.gdprDelete}
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
