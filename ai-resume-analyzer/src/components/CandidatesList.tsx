import React, { useState } from "react";
import { Candidate, Job, AppLanguage, UserRole } from "../types";
import {
  Search,
  Filter,
  Download,
  Plus,
  Linkedin,
  Compass,
  FileText,
  User,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Award
} from "lucide-react";

interface Props {
  candidates: Candidate[];
  jobs: Job[];
  onImportCandidate: (importData: any) => Promise<void>;
  onSelectCandidate: (candidateId: string) => void;
  selectedJobFilter: string;
  setSelectedJobFilter: (jobId: string) => void;
  language: AppLanguage;
  userRole: UserRole;
  t: Record<string, string>;
}

export default function CandidatesList({
  candidates,
  jobs,
  onImportCandidate,
  onSelectCandidate,
  selectedJobFilter,
  setSelectedJobFilter,
  language,
  userRole,
  t
}: Props) {
  const [showImportForm, setShowImportForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [minScore, setMinScore] = useState(0);

  // Import fields
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [boardSource, setBoardSource] = useState("LinkedIn Direct Import");
  const [targetJobId, setTargetJobId] = useState(jobs[0]?.id || "");
  const [pastedResume, setPastedResume] = useState("");
  const [loadingImport, setLoadingImport] = useState(false);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName || !candidateEmail || !targetJobId) return;

    setLoadingImport(true);
    try {
      await onImportCandidate({
        candidateName,
        candidateEmail,
        linkedinUrl,
        source: boardSource,
        jobId: targetJobId,
        rawResumeText: pastedResume
      });
      // reset form
      setCandidateName("");
      setCandidateEmail("");
      setLinkedinUrl("");
      setPastedResume("");
      setShowImportForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingImport(false);
    }
  };

  // Filter candidates
  const filteredCandidates = candidates.filter(cand => {
    const matchesSearch = cand.name.toLowerCase().includes(search.toLowerCase()) ||
      cand.email.toLowerCase().includes(search.toLowerCase()) ||
      cand.skills.some(s => s.toLowerCase().includes(search.toLowerCase())) ||
      cand.education.toLowerCase().includes(search.toLowerCase());

    const matchesJob = selectedJobFilter === "all" || cand.jobId === selectedJobFilter;
    const matchesStatus = statusFilter === "all" || cand.status === statusFilter;
    
    const score = cand.evaluation?.matchScore || 0;
    const matchesScore = score >= minScore;

    return matchesSearch && matchesJob && matchesStatus && matchesScore;
  });

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredCandidates.length === 0) return;

    const headers = ["ID", "Name", "Email", "Phone", "LinkedIn", "Source", "Status", "Experience Years", "Education", "Skills", "AI Match Score", "AI Recommendation"];
    const rows = filteredCandidates.map(cand => [
      cand.id,
      cand.name,
      cand.email,
      cand.phone,
      cand.linkedinUrl || "N/A",
      cand.source,
      cand.status,
      cand.experienceYears,
      cand.education,
      cand.skills.join("; "),
      cand.evaluation?.matchScore || "Unscreened",
      cand.evaluation?.recommendation || "Unscreened"
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + 
      [headers.join(","), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `AI_Candidates_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Applied":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "Screening":
        return "bg-cyan-50 text-cyan-700 border-cyan-100";
      case "Interviewing":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "Offered":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "Hired":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Rejected":
        return "bg-red-50 text-red-700 border-red-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (score >= 70) return "text-indigo-600 bg-indigo-50 border-indigo-100";
    if (score >= 50) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-red-600 bg-red-50 border-red-100";
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-800">{t.candidates}</h2>
          <p className="text-xs text-slate-400">View rankings, filter pipeline, and sync candidates</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            disabled={filteredCandidates.length === 0}
            className="px-3.5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.exportCsv}</span>
          </button>
          
          <button
            onClick={() => {
              if (jobs.length === 0) {
                alert("Please configure at least one job role first.");
                return;
              }
              setShowImportForm(!showImportForm);
            }}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.importCandidate}</span>
          </button>
        </div>
      </div>

      {/* Profile Sync/Import Form */}
      {showImportForm && (
        <form onSubmit={handleImport} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 text-sm md:text-base border-b border-slate-50 pb-2">
            {t.importCandidate}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">{t.candidateName} *</label>
              <input
                type="text"
                required
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="e.g. Maria Anders"
                className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">{t.candidateEmail} *</label>
              <input
                type="email"
                required
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="e.g. maria@example.com"
                className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1">{t.linkedinUrl}</label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">{t.boardSource} *</label>
              <select
                value={boardSource}
                onChange={(e) => setBoardSource(e.target.value)}
                className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              >
                <option value="LinkedIn Direct Import">LinkedIn Profile Sync</option>
                <option value="Indeed Connect">Indeed Job Board</option>
                <option value="Greenhouse ATS Link">Greenhouse ATS Sync</option>
                <option value="Lever API Integration">Lever ATS Sync</option>
                <option value="Direct Web Form">Direct Career Form</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Target Opening *</label>
              <select
                value={targetJobId}
                onChange={(e) => setTargetJobId(e.target.value)}
                className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              >
                {jobs.map(job => (
                  <option key={job.id} value={job.id}>{job.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">{t.uploadResumeText} *</label>
            <textarea
              required
              rows={4}
              value={pastedResume}
              onChange={(e) => setPastedResume(e.target.value)}
              placeholder="Paste raw CV / LinkedIn profile text content here..."
              className="w-full px-3.5 py-2 text-xs md:text-sm font-sans bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-50">
            <button
              type="button"
              onClick={() => setShowImportForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loadingImport}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold text-xs rounded-lg cursor-pointer"
            >
              {loadingImport ? "Syncing..." : t.importAction}
            </button>
          </div>
        </form>
      )}

      {/* Filter and Search controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search bar */}
          <div className="relative md:col-span-1">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchCandidate}
              className="w-full pl-9 pr-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
          </div>

          {/* Job Filter */}
          <div>
            <select
              value={selectedJobFilter}
              onChange={(e) => setSelectedJobFilter(e.target.value)}
              className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            >
              <option value="all">{t.allJobs}</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            >
              <option value="all">{t.allStatuses}</option>
              <option value="Applied">{t.statusApplied}</option>
              <option value="Screening">{t.statusScreening}</option>
              <option value="Interviewing">{t.statusInterviewing}</option>
              <option value="Offered">{t.statusOffered}</option>
              <option value="Hired">{t.statusHired}</option>
              <option value="Rejected">{t.statusRejected}</option>
            </select>
          </div>

          {/* Min score Slider */}
          <div className="flex flex-col justify-center px-1">
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold mb-1">
              <span>{t.minScore}</span>
              <span className="text-indigo-600 font-bold">{minScore}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
        </div>
      </div>

      {/* Candidates List Display */}
      {filteredCandidates.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-100 text-center space-y-2">
          <p className="text-sm text-slate-400 font-medium">{t.noCandidates}</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Desktop Table Headers */}
          <div className="hidden md:grid grid-cols-12 gap-2 p-4 bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <div className="col-span-4">Candidate & Role</div>
            <div className="col-span-2">Source</div>
            <div className="col-span-2">Pipeline Status</div>
            <div className="col-span-2 text-center">AI match score</div>
            <div className="col-span-2 text-right">Assessment</div>
          </div>

          <div className="divide-y divide-slate-50">
            {filteredCandidates.map((cand) => {
              const job = jobs.find(j => j.id === cand.jobId);
              const score = cand.evaluation?.matchScore;
              
              return (
                <div
                  key={cand.id}
                  onClick={() => onSelectCandidate(cand.id)}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2 p-4 items-center hover:bg-slate-50/50 cursor-pointer transition-colors group"
                >
                  {/* Candidate Name & Role info */}
                  <div className="col-span-12 md:col-span-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-sm border border-slate-200">
                      {cand.name.split(" ").map(n => n[0]).join("").substring(0, 2)}
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-bold text-slate-800 text-xs md:text-sm group-hover:text-indigo-600 transition-colors flex items-center gap-1">
                        <span>{cand.name}</span>
                        {cand.linkedinUrl && (
                          <a 
                            href={cand.linkedinUrl} 
                            target="_blank" 
                            rel="noreferrer" 
                            onClick={e => e.stopPropagation()}
                            className="text-slate-400 hover:text-indigo-600 shrink-0"
                          >
                            <Linkedin className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium truncate max-w-[240px]">
                        {job ? job.title : "Unassigned Open Position"}
                      </p>
                    </div>
                  </div>

                  {/* Source */}
                  <div className="col-span-6 md:col-span-2 flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                    <Compass className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{cand.source}</span>
                  </div>

                  {/* Status */}
                  <div className="col-span-6 md:col-span-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusStyle(cand.status)}`}>
                      {t[`status${cand.status}`] || cand.status}
                    </span>
                  </div>

                  {/* AI Score Badge */}
                  <div className="col-span-6 md:col-span-2 md:text-center mt-2 md:mt-0">
                    {score !== undefined ? (
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-xs font-bold font-mono tracking-tight shadow-sm max-w-fit" style={{ contentVisibility: "auto" }}>
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span className={getScoreColor(score).split(" ")[0]}>{score}%</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-300 font-semibold uppercase tracking-wider italic">Unscreened</span>
                    )}
                  </div>

                  {/* View Details Action */}
                  <div className="col-span-6 md:col-span-2 text-right mt-2 md:mt-0 flex items-center justify-end gap-1 text-xs text-indigo-600 font-bold">
                    <span className="hidden md:inline group-hover:underline">{t.backToList ? "Review Profile" : "Review"}</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
