export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  sentAt: string;
};

/** Seed thread for the UI until the real model is wired up. */
export const DUMMY_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    role: "assistant",
    content:
      "Welcome back, adventurer. I am your Quest Master. What would you like to tackle today?",
    sentAt: "2026-03-08T08:00:00.000Z",
  },
  {
    id: "m2",
    role: "user",
    content: "I want to finish my morning workout quest this week.",
    sentAt: "2026-03-08T08:01:12.000Z",
  },
  {
    id: "m3",
    role: "assistant",
    content:
      "Good choice. Your **Complete 5 morning workouts** sub-quest is already in progress. You have 10 pts logged from waking at 6:00 AM.\n\nNext I'd suggest:\n1. Finish today's session (+70 pts)\n2. Log it in the app (+10 pts)\n\nWant me to nudge you tomorrow at 6:00?",
    sentAt: "2026-03-08T08:01:45.000Z",
  },
  {
    id: "m4",
    role: "user",
    content: "Yes, and add a short cool-down step if it's missing.",
    sentAt: "2026-03-08T08:02:30.000Z",
  },
  {
    id: "m5",
    role: "assistant",
    content:
      "Done. I added **Stretch for 5 minutes** as step 3 (15 pts). Your quest now totals 105 pts when fully cleared.\n\nOpen `/quests` to see the updated checklist.",
    sentAt: "2026-03-08T08:02:58.000Z",
  },
];

export const DUMMY_QUICK_PROMPTS = [
  "What should I do today?",
  "Break my goal into steps",
  "How much XP is left on this quest?",
] as const;
