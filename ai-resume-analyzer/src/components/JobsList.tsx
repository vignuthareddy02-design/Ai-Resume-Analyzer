import React, { useState } from "react";
import { Job, AppLanguage, UserRole } from "../types";
import { Plus, Trash2, MapPin, Building, Calendar, Scale, Info, CheckSquare } from "lucide-react";

interface Props {
  jobs: Job[];
  roleCountMap: Record<string, number>;
  onAddJob: (jobData: any) => Promise<void>;
  onDeleteJob: (jobId: string) => Promise<void>;
  onSelectJob: (jobId: string) => void;
  language: AppLanguage;
  userRole: UserRole;
  t: Record<string, string>;
}

export default function JobsList({
  jobs,
  roleCountMap,
  onAddJob,
  onDeleteJob,
  onSelectJob,
  language,
  userRole,
  t
}: Props) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [location, setLocation] = useState("Remote");
  const [description, setDescription] = useState("");
  const [reqsText, setReqsText] = useState("");
  const [weightSkills, setWeightSkills] = useState(40);
  const [weightExperience, setWeightExperience] = useState(40);
  const [weightEducation, setWeightEducation] = useState(20);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;
    
    setLoading(true);
    try {
      const requirements = reqsText
        .split("\n")
        .map(line => line.trim())
        .filter(line => line.length > 0);
        
      await onAddJob({
        title,
        department,
        location,
        description,
        requirements,
        weightSkills,
        weightExperience,
        weightEducation
      });
      
      // Reset form
      setTitle("");
      setDepartment("Engineering");
      setLocation("Remote");
      setDescription("");
      setReqsText("");
      setWeightSkills(40);
      setWeightExperience(40);
      setWeightEducation(20);
      setShowAddForm(false);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleWeightChange = (type: "skills" | "experience" | "education", val: number) => {
    // Basic logic to balance slider values
    if (type === "skills") {
      setWeightSkills(val);
      const remaining = 100 - val;
      setWeightExperience(Math.round(remaining * 0.6));
      setWeightEducation(Math.round(remaining * 0.4));
    } else if (type === "experience") {
      setWeightExperience(val);
      const remaining = 100 - val;
      setWeightSkills(Math.round(remaining * 0.6));
      setWeightEducation(Math.round(remaining * 0.4));
    } else {
      setWeightEducation(val);
      const remaining = 100 - val;
      setWeightSkills(Math.round(remaining * 0.5));
      setWeightExperience(Math.round(remaining * 0.5));
    }
  };

  const isAuthorized = userRole === "admin";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-800">{t.jobRoles}</h2>
          <p className="text-xs text-slate-400">Configure target profiles and AI weights for ranking</p>
        </div>
        {isAuthorized && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="self-start px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.createJob}</span>
          </button>
        )}
      </div>

      {/* Add job description form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 text-sm md:text-base border-b border-slate-50 pb-2">
            {t.createJob}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1">{t.jobTitle} *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Backend Engineer"
                className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">{t.department} *</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              >
                <option value="Engineering">Engineering</option>
                <option value="AI & Innovation">AI & Innovation</option>
                <option value="Product & Design">Product & Design</option>
                <option value="Marketing & Growth">Marketing & Growth</option>
                <option value="Operations">Operations</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">{t.location} *</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. San Francisco, Hybrid"
                className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">{t.description} *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline the core focus of the role, team responsibilities..."
              className="w-full px-3.5 py-2 text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              {t.requirements}
            </label>
            <textarea
              rows={4}
              value={reqsText}
              onChange={(e) => setReqsText(e.target.value)}
              placeholder="e.g.&#13;3+ years experience with React&#13;Strong testing skills with Jest&#13;B.S. in Computer Science or similar"
              className="w-full px-3.5 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
            />
          </div>

          {/* AI Weights */}
          <div className="bg-slate-50/50 p-4 rounded-xl space-y-3">
            <div className="flex items-center gap-1.5 text-xs text-indigo-700 font-bold">
              <Scale className="w-4 h-4" />
              <span>{t.weights}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
                  <span>{t.weightSkills}</span>
                  <span className="text-indigo-600">{weightSkills}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weightSkills}
                  onChange={(e) => handleWeightChange("skills", Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
                  <span>{t.weightExp}</span>
                  <span className="text-indigo-600">{weightExperience}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weightExperience}
                  onChange={(e) => handleWeightChange("experience", Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
                  <span>{t.weightEdu}</span>
                  <span className="text-indigo-600">{weightEducation}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weightEducation}
                  onChange={(e) => handleWeightChange("education", Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-50">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold text-xs rounded-lg cursor-pointer"
            >
              {loading ? "Saving..." : t.save}
            </button>
          </div>
        </form>
      )}

      {/* Jobs Grid */}
      {jobs.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-100 text-center space-y-2">
          <p className="text-sm text-slate-400 font-medium">{t.noJobs}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => {
            const count = roleCountMap[job.id] || 0;
            return (
              <div
                key={job.id}
                className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between hover:border-indigo-100 hover:shadow-md transition-all group"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="space-y-1">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-semibold">
                        {job.department}
                      </span>
                      <h3 className="font-bold text-slate-800 text-sm md:text-base group-hover:text-indigo-600 transition-colors">
                        {job.title}
                      </h3>
                    </div>
                    {isAuthorized && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm("Are you sure you want to delete this job description and all associated candidates?")) {
                            onDeleteJob(job.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete Role"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-slate-400 text-xs">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <p className="text-slate-500 text-xs line-clamp-3 leading-relaxed">
                    {job.description}
                  </p>

                  {/* Requirements Preview */}
                  {job.requirements.length > 0 && (
                    <div className="space-y-1.5 pt-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Key Requirements</p>
                      <div className="space-y-1">
                        {job.requirements.slice(0, 3).map((req, i) => (
                          <div key={i} className="flex items-start gap-1 text-[11px] text-slate-600">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1 shrink-0" />
                            <span className="line-clamp-1">{req}</span>
                          </div>
                        ))}
                        {job.requirements.length > 3 && (
                          <p className="text-[10px] text-indigo-500 font-semibold pl-2.5">
                            +{job.requirements.length - 3} more requirements...
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* AI Weights tags */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 text-[10px] text-slate-400 font-medium">
                    <span className="flex items-center gap-0.5 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                      Skills: <b className="text-indigo-600">{job.weightSkills}%</b>
                    </span>
                    <span className="flex items-center gap-0.5 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                      Experience: <b className="text-indigo-600">{job.weightExperience}%</b>
                    </span>
                    <span className="flex items-center gap-0.5 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                      Education: <b className="text-indigo-600">{job.weightEducation}%</b>
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-50 mt-4 pt-3 flex items-center justify-between">
                  <div className="text-xs">
                    <span className="font-bold text-indigo-600 text-sm">{count}</span>
                    <span className="text-slate-400 ml-1">applicants</span>
                  </div>
                  <button
                    onClick={() => onSelectJob(job.id)}
                    className="px-3.5 py-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-bold rounded-lg border border-slate-100 hover:border-indigo-100 transition-colors cursor-pointer"
                  >
                    View Applicants
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
