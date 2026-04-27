export type CategoryId = "love" | "future" | "past" | "money";

export interface Category {
  id: CategoryId;
  label: string;
  emoji: string;
  gradient: string;
  color: string;
  questions: string[];
}

export const CATEGORIES: Record<CategoryId, Category> = {
  love: {
    id: "love",
    label: "Love",
    emoji: "❤️",
    gradient: "var(--gradient-love)",
    color: "var(--love)",
    questions: [
      "What does unconditional love mean to you?",
      "Who in your life makes you feel most seen?",
      "When was the last time you said 'I love you' and meant it deeply?",
      "What's the most romantic moment you've ever experienced?",
      "If love were a color, what would yours be today?",
      "What quality do you cherish most in a partner?",
      "How do you show love without using words?",
      "What does your heart need right now?",
      "Who deserves your forgiveness today?",
      "What's a love lesson you wish you'd learned sooner?",
    ],
  },
  future: {
    id: "future",
    label: "Future",
    emoji: "🔮",
    gradient: "var(--gradient-future)",
    color: "var(--future)",
    questions: [
      "Where do you see yourself in five years?",
      "What dream are you afraid to chase?",
      "What's one habit you'll thank yourself for in the future?",
      "If you could guarantee one outcome, what would it be?",
      "What does your ideal tomorrow look like?",
      "What legacy do you want to leave behind?",
      "What's the next big leap you're planning?",
      "Which version of yourself are you becoming?",
      "What would you attempt if you knew you couldn't fail?",
      "What's whispering to you about what's next?",
    ],
  },
  past: {
    id: "past",
    label: "Past",
    emoji: "⏳",
    gradient: "var(--gradient-past)",
    color: "var(--past)",
    questions: [
      "What memory still makes you smile?",
      "What's one moment you'd relive forever?",
      "What lesson did your hardest year teach you?",
      "Who from your past deserves a thank you?",
      "What old version of yourself are you proud of?",
      "What's a chapter you're finally ready to close?",
      "Which childhood dream do you still carry?",
      "What's your favorite story to tell about yourself?",
      "What did you outgrow that once defined you?",
      "If you could whisper one thing to your younger self, what would it be?",
    ],
  },
  money: {
    id: "money",
    label: "Money",
    emoji: "💰",
    gradient: "var(--gradient-money)",
    color: "var(--money)",
    questions: [
      "What does true wealth mean to you?",
      "What's the best money you've ever spent?",
      "If money were no object, what would you do today?",
      "What's your relationship with abundance?",
      "What belief about money are you ready to release?",
      "What would financial freedom unlock for you?",
      "What's a smart money move you've made recently?",
      "What does 'enough' look like in your life?",
      "Where could you be more generous?",
      "What's one investment in yourself worth making now?",
    ],
  },
};

export const CATEGORY_ORDER: CategoryId[] = ["love", "future", "past", "money"];
