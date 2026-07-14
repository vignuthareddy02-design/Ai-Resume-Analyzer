import React, { useState } from "react";
import { Candidate, Job, AppLanguage, UserRole, CandidateNote } from "../types";
import {
  ArrowLeft,
  Briefcase,
  Mail,
  Phone,
  Linkedin,
  Clock,
  MessageSquare,
  FileText,
  Play,
  TrendingUp,
  Sliders,
  CheckCircle,
  AlertTriangle,
  XCircle,
  FileCheck,
  Send,
  Trash2,
  Download
} from "lucide-react";

interface Props {
  candidateId: string;
  candidate: Candidate;
  job?: Job;
  currentUserRole: UserRole;
  currentUserName: string;
  onScreenCandidate: (candidateId: string) => Promise<void>;
  onUpdateStatus: (candidateId: string, status: string, noteText?: string) => Promise<void>;
  onAddNote: (candidateId: string, noteText: string) => Promise<void>;
  onDeleteCandidate: (candidateId: string) => Promise<void>;
  onExportGDPR: (candidateId: string) => void;
  onBack: () => void;
  language: AppLanguage;
  t: Record<string, string>;
  notifications: any[];
}

export default function CandidateDetails({
  candidateId,
  candidate,
  job,
  currentUserRole,
  currentUserName,
  onScreenCandidate,
  onUpdateStatus,
  onAddNote,
  onDeleteCandidate,
  onExportGDPR,
  onBack,
  language,
  t,
  notifications
}: Props) {
  const [screening, setScreening] = useState(false);
  const [status, setStatus] = useState(candidate.status);
  const [statusNote, setStatusNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [postingNote, setPostingNote] = useState(false);

  // Filter notification email logs corresponding to this specific candidate
  const candidateEmails = notifications.filter(n => n.candidateId === candidate.id);

  const handleScreening = async () => {
    setScreening(true);
    try {
      await onScreenCandidate(candidate.id);
    } catch (e) {
      console.error(e);
    } finally {
      setScreening(false);
    }
  };

  const handleStatusChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingStatus(true);
    try {
      await onUpdateStatus(candidate.id, status, statusNote);
      setStatusNote("");
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setPostingNote(true);
    try {
      await onAddNote(candidate.id, newNote);
      setNewNote("");
    } catch (err) {
      console.error(err);
    } finally {
      setPostingNote(false);
    }
  };

  const handleDelete = async () => {
    if (confirm("GDPR Article 17 Action: This will permanently erase this candidate from the databases and clean any server sync logs. This action is irreversible. Continue?")) {
      try {
        await onDeleteCandidate(candidate.id);
        onBack();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const getRecIcon = (rec: string) => {
    switch (rec) {
      case "Hire":
        return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      case "Interview":
        return <Sliders className="w-5 h-5 text-indigo-600" />;
      case "Screen":
        return <Clock className="w-5 h-5 text-amber-600" />;
      case "Reject":
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getRecBg = (rec: string) => {
    switch (rec) {
      case "Hire":
        return "bg-emerald-50 text-emerald-800 border-emerald-100";
      case "Interview":
        return "bg-indigo-50 text-indigo-800 border-indigo-100";
      case "Screen":
        return "bg-amber-50 text-amber-800 border-amber-100";
      case "Reject":
        return "bg-red-50 text-red-800 border-red-100";
      default:
        return "bg-slate-50 text-slate-800 border-slate-100";
    }
  };

  const evaluation = candidate.evaluation;

  return (
    <div className="space-y-6" id="candidate-details-view">
      {/* Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <button
          onClick={onBack}
          className="self-start px-3 py-1.5 hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-lg text-xs md:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToList}</span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          {/* GDPR Portability Export */}
          <button
            onClick={() => onExportGDPR(candidate.id)}
            className="px-3.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
            title="Download personal candidate data as compliance JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.gdprExport}</span>
          </button>
          
          {/* GDPR deletion under Art.17 */}
          {currentUserRole === "admin" && (
            <button
              onClick={handleDelete}
              className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.gdprDelete}</span>
            </button>
          )}
        </div>
      </div>

      {/* Candidate Main Info Row */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-700 font-extrabold text-xl rounded-2xl flex items-center justify-center border border-indigo-100 shrink-0">
            {candidate.name.split(" ").map(n => n[0]).join("").substring(0, 2)}
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <span>{candidate.name}</span>
              {candidate.linkedinUrl && (
                <a
                  href={candidate.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  <Linkedin className="w-4.5 h-4.5" />
                </a>
              )}
            </h2>
            <p className="text-xs text-indigo-600 font-semibold flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5" />
              <span>{job ? job.title : "Unassigned Opening"}</span>
            </p>
          </div>
        </div>

        {/* Quick Contact Chips */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
          <span className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg">
            <Mail className="w-3.5 h-3.5 text-slate-400" />
            <span>{candidate.email}</span>
          </span>
          <span className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg">
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            <span>{candidate.phone}</span>
          </span>
        </div>
      </div>

      {/* Layout Content Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left column: Resume, Note taking, and emails (col span 7) */}
        <div className="xl:col-span-7 space-y-6">
          
          {/* Resume Raw file text */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-sm md:text-base">
                <FileText className="w-5 h-5 text-slate-500" />
                <span>{t.resumeView}</span>
              </div>
              <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono">
                {candidate.resumeFileName}
              </span>
            </div>
            
            {/* Scrollable resume container */}
            <div className="bg-slate-50/50 p-4 rounded-xl max-h-[360px] overflow-y-auto text-xs font-sans text-slate-600 leading-relaxed whitespace-pre-wrap border border-slate-100/50">
              {candidate.resumeText}
            </div>
          </div>

          {/* Manager Comments Section */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm md:text-base border-b border-slate-50 pb-2">
              <MessageSquare className="w-5 h-5 text-indigo-600" />
              <span>{t.notesTitle}</span>
            </div>

            {/* Note writing form */}
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                required
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder={t.addNotePlaceholder}
                className="flex-1 px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              />
              <button
                type="submit"
                disabled={!newNote.trim() || postingNote}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.addNote}</span>
              </button>
            </form>

            {/* Render historic comments */}
            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {candidate.notes.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No notes added yet by directors.</p>
              ) : (
                candidate.notes.map((note) => (
                  <div key={note.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100/30 text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-800">{note.author}</span>
                        <span className="bg-indigo-50 text-indigo-700 text-[9px] px-1.5 py-0.2 rounded-full uppercase">
                          {note.role}
                        </span>
                      </div>
                      <span>{new Date(note.createdAt).toLocaleDateString()} {new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-slate-600 whitespace-pre-wrap">{note.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Automated candidate email notification tracking */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
            <div className="flex flex-col gap-1 border-b border-slate-50 pb-2">
              <h3 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-1.5">
                <Mail className="w-5 h-5 text-indigo-600" />
                <span>{t.statusNotificationLog}</span>
              </h3>
              <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                {t.logsDesc}
              </p>
            </div>

            <div className="space-y-3 max-h-[220px] overflow-y-auto">
              {candidateEmails.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No emails triggered yet. Change pipeline state to generate automated emails.</p>
              ) : (
                candidateEmails.map((email) => (
                  <div key={email.id} className="p-3 bg-emerald-50/20 rounded-xl border border-emerald-100/30 text-xs space-y-1.5">
                    <div className="flex items-center justify-between font-semibold text-[10px] text-emerald-700">
                      <span>Status: {email.status}</span>
                      <span>{new Date(email.sentAt).toLocaleString()}</span>
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-slate-800">Subject: {email.subject}</p>
                      <p className="text-slate-500 bg-white p-2.5 rounded border border-slate-100/50 whitespace-pre-line leading-relaxed font-mono text-[10px]">{email.body}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right column: AI matching, status updates (col span 5) */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* Screening pipeline status controller */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-sm md:text-base border-b border-slate-50 pb-2">
              Candidate Pipeline Stage
            </h3>

            <form onSubmit={handleStatusChange} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="md:col-span-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pipeline Stage</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-2 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none font-semibold text-slate-700 focus:border-indigo-500"
                  >
                    <option value="Applied">{t.statusApplied}</option>
                    <option value="Screening">{t.statusScreening}</option>
                    <option value="Interviewing">{t.statusInterviewing}</option>
                    <option value="Offered">{t.statusOffered}</option>
                    <option value="Hired">{t.statusHired}</option>
                    <option value="Rejected">{t.statusRejected}</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status change notes</label>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Provide reason for state shift..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              
              <button
                type="submit"
                disabled={updatingStatus}
                className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer"
              >
                {updatingStatus ? "Updating..." : "Update Pipeline Status"}
              </button>
            </form>
          </div>

          {/* AI Machine Learning Report Box */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-50/50 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between border-b border-slate-50 pb-2">
              <h3 className="font-extrabold text-slate-800 text-sm md:text-base flex items-center gap-1.5">
                <FileCheck className="w-5 h-5 text-indigo-600" />
                <span>{t.aiReport}</span>
              </h3>
              
              <button
                onClick={handleScreening}
                disabled={screening}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-bold text-[11px] rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{screening ? t.analyzing : t.runAiScreening}</span>
              </button>
            </div>

            {/* AI Screening output representation */}
            {!evaluation ? (
              <div className="p-6 text-center space-y-3 bg-slate-50/30 rounded-2xl border border-dashed border-slate-200">
                <p className="text-xs text-slate-400 font-medium leading-relaxed">
                  Screen CV to extract machine learning matching scores, identify skill gaps, and generate helpful candidate feedback.
                </p>
                <button
                  onClick={handleScreening}
                  disabled={screening}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-indigo-600 font-bold text-xs rounded-lg transition-all cursor-pointer"
                >
                  {screening ? t.analyzing : "Analyze Candidate with Gemini"}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Score and Rec widgets */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Big Match Score circle */}
                  <div className="bg-slate-50/50 p-4 rounded-xl flex items-center gap-3 border border-slate-100/50 justify-center">
                    <div className="relative flex items-center justify-center">
                      <svg className="w-16 h-16 transform -rotate-90">
                        <circle cx="32" cy="32" r="28" stroke="#f1f5f9" strokeWidth="6" fill="transparent" />
                        <circle cx="32" cy="32" r="28" stroke="#6366f1" strokeWidth="6" fill="transparent"
                                strokeDasharray={175}
                                strokeDashoffset={175 - (175 * evaluation.matchScore) / 100}
                        />
                      </svg>
                      <span className="absolute text-sm font-extrabold text-slate-800 font-mono">{evaluation.matchScore}%</span>
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wide">Match Score</h4>
                      <p className="text-[10px] text-slate-400">Weighted aggregate</p>
                    </div>
                  </div>

                  {/* Recommendation banner */}
                  <div className={`p-4 rounded-xl border flex flex-col justify-center items-center text-center space-y-1 ${getRecBg(evaluation.recommendation)}`}>
                    <div className="flex items-center gap-1">
                      {getRecIcon(evaluation.recommendation)}
                      <span className="font-extrabold text-xs uppercase tracking-wide">AI Verdict</span>
                    </div>
                    <span className="text-lg font-black">{evaluation.recommendation.toUpperCase()}</span>
                  </div>
                </div>

                {/* Score breakdown metrics */}
                <div className="grid grid-cols-3 gap-2 text-center bg-slate-50/30 p-2.5 rounded-xl border border-slate-50">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Skills</span>
                    <p className="text-sm font-bold text-slate-700 font-mono">{evaluation.skillsScore}%</p>
                  </div>
                  <div className="space-y-0.5 border-x border-slate-100">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Experience</span>
                    <p className="text-sm font-bold text-slate-700 font-mono">{evaluation.experienceScore}%</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Education</span>
                    <p className="text-sm font-bold text-slate-700 font-mono">{evaluation.educationScore}%</p>
                  </div>
                </div>

                {/* Matched & Missing Skills tags */}
                <div className="space-y-2">
                  <div>
                    <h5 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide mb-1 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>{t.matchedSkills}</span>
                    </h5>
                    <div className="flex flex-wrap gap-1">
                      {evaluation.matchedSkills.length === 0 ? (
                        <span className="text-[10px] text-slate-400 italic">No matches extracted.</span>
                      ) : (
                        evaluation.matchedSkills.map((s, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-semibold border border-emerald-100">
                            {s}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide mb-1 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                      <span>{t.missingSkills}</span>
                    </h5>
                    <div className="flex flex-wrap gap-1">
                      {evaluation.missingSkills.length === 0 ? (
                        <span className="text-[10px] text-emerald-600 font-medium">None, matching candidate meets requirements beautifully!</span>
                      ) : (
                        evaluation.missingSkills.map((s, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-red-50 text-red-700 rounded text-[10px] font-semibold border border-red-100">
                            {s}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Detailed comments summaries */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="space-y-1">
                    <h5 className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wide">{t.managerSummary}</h5>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-2.5 rounded-lg border border-slate-100/50">
                      {evaluation.managerSummary}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h5 className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wide">{t.tailoredFeedback}</h5>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-2.5 rounded-lg border border-slate-100/50">
                      {evaluation.candidateFeedback}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 text-right font-medium italic pt-1 border-t border-slate-50">
                  Screened via ML Models at {new Date(evaluation.screenedAt).toLocaleDateString()}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
