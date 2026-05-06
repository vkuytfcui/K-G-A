export type ProfileResult = { summary: string; strengths: string[]; weaknesses: string[]; strategy: string };
export type Topic = { id: string; title: string; score: number; rationale: string; format: string };
export type ContentDraft = { title: string; script: string; coverText: string; tags: string[]; comments: string[] };
export type CalendarPlan = { day: string; topic: string; format: string; optimalTime: string };
export type ReviewResult = { performance: string; nextSteps: string[] };

export type AppState = {
  apiProvider?: 'xiaomi' | 'gemini' | 'tencent' | 'openai' | 'anthropic';
  accountHandle: string;
  niche: string;
  profileResult: ProfileResult | null;
  topics: Topic[];
  selectedTopic: Topic | null;
  contentDraft: ContentDraft | null;
  calendarPlan: CalendarPlan[] | null;
  reviewResult: ReviewResult | null;
};
