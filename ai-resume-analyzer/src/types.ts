export type UserRole = "admin" | "hiring_manager" | "recruiter";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  description: string;
  requirements: string[];
  weightSkills: number;
  weightExperience: number;
  weightEducation: number;
  createdAt: string;
}

export interface CandidateNote {
  id: string;
  author: string;
  role: string;
  text: string;
  createdAt: string;
}

export interface Evaluation {
  matchScore: number;
  skillsScore: number;
  experienceScore: number;
  educationScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  candidateFeedback: string;
  managerSummary: string;
  recommendation: "Hire" | "Interview" | "Screen" | "Reject";
  screenedAt: string;
}

export interface Candidate {
  id: string;
  jobId: string;
  name: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  source: string;
  status: "Applied" | "Screening" | "Interviewing" | "Offered" | "Hired" | "Rejected";
  resumeText: string;
  resumeFileName: string;
  experienceYears: number;
  education: string;
  skills: string[];
  notes: CandidateNote[];
  evaluation?: Evaluation;
  createdAt: string;
  lastUpdated: string;
}

export interface NotificationLog {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  status: string;
  subject: string;
  body: string;
  sentAt: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  avatar: string;
  text: string;
  timestamp: string;
}

export interface IntegrationLog {
  timestamp: string;
  action: string;
  status: "success" | "failed";
  detail: string;
}

export interface AppState {
  users: User[];
  currentUserId: string;
  jobs: Job[];
  candidates: Candidate[];
  notifications: NotificationLog[];
  chatMessages: ChatMessage[];
  integrationLogs: IntegrationLog[];
}

export type AppLanguage = "en" | "es" | "fr" | "de" | "ja" | "zh";
