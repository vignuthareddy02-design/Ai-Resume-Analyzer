import React from "react";
import { AppState, AppLanguage, ChatMessage } from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import {
  Users,
  Award,
  CheckCircle,
  Clock,
  Briefcase,
  Layers,
  ArrowRight
} from "lucide-react";
import CollaborationChat from "./CollaborationChat";

interface Props {
  state: AppState;
  onSendMessage: (text: string) => Promise<void>;
  language: AppLanguage;
  t: Record<string, string>;
  setView: (view: "dashboard" | "jobs" | "candidates" | "integrations") => void;
}

export default function Dashboard({ state, onSendMessage, language, t, setView }: Props) {
  // Aggregate candidate metrics
  const totalCands = state.candidates.length;
  
  // Average score among candidates with evaluation
  const evaluatedCands = state.candidates.filter(c => c.evaluation);
  const avgScore = evaluatedCands.length > 0 
    ? Math.round(evaluatedCands.reduce((acc, curr) => acc + (curr.evaluation?.matchScore || 0), 0) / evaluatedCands.length)
    : 0;
    
  const offeredHired = state.candidates.filter(
    c => c.status === "Offered" || c.status === "Hired"
  ).length;
  
  const screeningCount = state.candidates.filter(c => c.status === "Screening" || c.status === "Applied").length;

  // Prepare data for Funnel Chart
  const statuses = ["Applied", "Screening", "Interviewing", "Offered", "Hired", "Rejected"];
  const funnelData = statuses.map(status => {
    const labelMap: Record<string, string> = {
      Applied: t.statusApplied,
      Screening: t.statusScreening,
      Interviewing: t.statusInterviewing,
      Offered: t.statusOffered,
      Hired: t.statusHired,
      Rejected: t.statusRejected
    };
    return {
      name: labelMap[status] || status,
      value: state.candidates.filter(c => c.status === status).length
    };
  });

  // Prepare data for Department distribution
  const deptDataMap: Record<string, number> = {};
  state.candidates.forEach(cand => {
    const job = state.jobs.find(j => j.id === cand.jobId);
    const dept = job ? job.department : "General";
    deptDataMap[dept] = (deptDataMap[dept] || 0) + 1;
  });
  
  const deptData = Object.keys(deptDataMap).map(key => ({
    name: key,
    value: deptDataMap[key]
  }));

  const COLORS = ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <div className="space-y-6">
      {/* Metrics Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="stats-bento-grid">
        <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 transition-all hover:shadow-md hover:scale-[1.01]">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Users className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">{t.totalCandidates}</p>
            <h4 className="text-xl md:text-2xl font-bold text-slate-800">{totalCands}</h4>
          </div>
        </div>

        <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 transition-all hover:shadow-md hover:scale-[1.01]">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Award className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">{t.averageScore}</p>
            <h4 className="text-xl md:text-2xl font-bold text-slate-800">
              {avgScore}%
            </h4>
          </div>
        </div>

        <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 transition-all hover:shadow-md hover:scale-[1.01]">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <CheckCircle className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">{t.placedHired}</p>
            <h4 className="text-xl md:text-2xl font-bold text-slate-800">{offeredHired}</h4>
          </div>
        </div>

        <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 transition-all hover:shadow-md hover:scale-[1.01]">
          <div className="p-3 bg-cyan-50 text-cyan-600 rounded-xl">
            <Clock className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">{t.screeningQueue}</p>
            <h4 className="text-xl md:text-2xl font-bold text-slate-800">{screeningCount}</h4>
          </div>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Pipeline funnel chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-base md:text-lg">{t.funnelTitle}</h3>
              <p className="text-xs text-slate-400">Total pipeline breakdown of candidates</p>
            </div>
            <button 
              onClick={() => setView("candidates")}
              className="text-indigo-600 hover:text-indigo-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              Manage Candidates <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1e293b", borderRadius: "10px", border: "none", color: "#fff" }}
                  labelClassName="font-semibold text-slate-300"
                />
                <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={50}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department distribution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-base md:text-lg mb-1">Departments</h3>
            <p className="text-xs text-slate-400 mb-4">Applicant split across key job domains</p>
          </div>

          <div className="h-[180px] w-full relative flex items-center justify-center">
            {deptData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deptData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {deptData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 text-xs italic">No department data</div>
            )}
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-extrabold text-slate-800">{totalCands}</span>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Talents</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4">
            {deptData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="truncate max-w-[100px]" title={item.name}>{item.name}</span>
                <span className="font-semibold text-slate-900">({item.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Collaboration and Audit Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recruiter manager shared chatroom */}
        <CollaborationChat 
          messages={state.chatMessages} 
          onSendMessage={onSendMessage} 
          language={language} 
          t={t} 
        />

        {/* Audit Log list */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col h-[400px]">
          <div className="mb-4">
            <h3 className="font-bold text-slate-800 text-base md:text-lg">{t.recentActivity}</h3>
            <p className="text-xs text-slate-400">Chronological history of compliance and sync logs</p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {state.integrationLogs.map((log, index) => (
              <div key={index} className="p-3 rounded-xl border border-slate-50 bg-slate-50/30 text-xs flex items-start gap-3">
                <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${log.status === "success" ? "bg-emerald-500" : "bg-red-500"}`} />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800">{log.action}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-500">{log.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
