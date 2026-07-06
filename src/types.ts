export enum UserRole {
  CITIZEN = 'citizen',
  OFFICER = 'officer',
  DEPT_ADMIN = 'dept_admin',
  SUPER_ADMIN = 'super_admin'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  civicPoints: number;
  impactScore: number;
  communityRank: number;
  badges: string[];
}

export enum ComplaintCategory {
  POTHOLE = 'Pothole',
  GARBAGE = 'Garbage',
  WATER_LEAKAGE = 'Water Leakage',
  BROKEN_LIGHT = 'Broken Streetlight',
  DRAINAGE = 'Drainage',
  TRAFFIC_SIGNAL = 'Traffic Signal',
  ILLEGAL_DUMPING = 'Illegal Dumping',
  SEWAGE = 'Sewage',
  PUBLIC_SAFETY = 'Public Safety',
  OTHER = 'Other'
}

export enum ComplaintSeverity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export enum ComplaintStatus {
  PENDING = 'Pending',
  ASSIGNED = 'Assigned',
  WORKING = 'Working',
  VERIFICATION = 'Verification',
  RESOLVED = 'Resolved'
}

export interface TimelineEvent {
  status: ComplaintStatus;
  title: string;
  description: string;
  timestamp: string;
  updatedBy?: string;
}

export interface ComplaintComment {
  id: string;
  authorName: string;
  authorRole: UserRole;
  text: string;
  createdAt: string;
}

export interface AIAnalysisResult {
  detectedCategory: string;
  estimatedSeverity: ComplaintSeverity;
  urgencyScore: number; // 0-100
  title: string;
  description: string;
  responsibleDepartment: string;
  duplicateProbability: number; // percentage
  isFakeProbability: number; // percentage
  confidence: number; // percentage
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  severity: ComplaintSeverity;
  priorityScore: number; // Calculated dynamically or saved
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: ComplaintStatus;
  anonymous: boolean;
  latitude: number;
  longitude: number;
  image?: string; // base64 or placeholder URL
  voiceAudio?: string; // voice audio url/base64 simulation
  upvotes: number;
  upvotedBy: string[]; // List of user IDs
  citizensAffected: number;
  createdAt: string;
  updatedAt: string;
  authorId: string;
  authorName: string;
  assignedTo?: string; // Officer Name
  timeline: TimelineEvent[];
  comments: ComplaintComment[];
  isFake?: boolean;
  aiAnalysis?: AIAnalysisResult;
  verificationCode?: string; // For Citizen verification when resolving
  carbonSavedKg?: number; // Carbon offset of resolving it
}

export interface Department {
  id: string;
  name: string;
  head: string;
  budgetAllocated: number;
  budgetSpent: number;
  activeOfficersCount: number;
  resolvedCount: number;
  totalCount: number;
  zone: string;
}

export interface HotspotPrediction {
  id: string;
  area: string;
  riskScore: number; // 0-100
  riskType: 'Pothole Surge' | 'Waste Accumulation' | 'Drainage Overload' | 'Flood Risk' | 'Power Grid Weakness';
  predictedTimeframe: string;
  confidence: number; // percentage
  resourceSuggestion: string;
  coordinates: { lat: number; lng: number };
}
