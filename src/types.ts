export type UserRole = 'client' | 'admin';
export type UserStatus = 'active' | 'warning' | 'strict' | 'at_risk';
export type PlanLevel = 'basic' | 'premium';
export type MissionType = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type ChatMessageType = 'help' | 'blocker' | 'feedback' | 'system';

export interface UserProfile {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  onboardingComplete: boolean;
  disciplineRating: number;
  consistencyScore: number;
  primaryGoal: string;
  biggestLeak: string;
  currentRoutine: string;
  planLevel: PlanLevel;
  status: UserStatus;
  missCount: number;
  missionStreak: number;
  streakUpdatedAt?: string;
  lastActiveAt: string;
  createdAt: string;
}

export interface Mission {
  id: string;
  userId: string;
  title: string;
  type: MissionType;
  scheduledTime?: string;
  duration?: number; // duration in minutes
  isDefault: boolean;
  createdAt: string;
}

export interface MissionLog {
  id: string;
  missionId: string;
  userId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  completedAt?: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  date: string;
  avoided: string;
  breakDiscipline: string;
  fixTomorrow: string;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  participants: string[];
  lastMessage: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  content: string;
  type: ChatMessageType;
  createdAt: string;
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';
  path: string | null;
  authInfo: {
    userId: string;
    email: string;
    emailVerified: boolean;
    isAnonymous: boolean;
    providerInfo: { providerId: string; displayName: string; email: string; }[];
  }
}
