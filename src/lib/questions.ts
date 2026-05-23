export type CategoryId = "love" | "future" | "past" | "money";

export interface Category {
  id: CategoryId;
  label: string;
  gradient: string;
  color: string;
  questions: string[];
}

export const CATEGORIES: Record<CategoryId, Category> = {
  love: {
    id: "love",
    label: "Love",
    gradient: "var(--gradient-love)",
    color: "var(--love)",
    questions: [
      "What is the biggest lesson you’ve learned from love?",
      "Who has had the strongest emotional impact on your life?",
      "What qualities do you value most in a partner?",
      "Have you ever experienced heartbreak that changed you?",
      "What does a healthy relationship look like to you?",
      "What is your biggest fear when it comes to love?",
      "Do you believe soulmates are real?",
      "What is something you wish people understood about you in relationships?",
      "What makes you feel most loved and appreciated?",
      "If you could relive one romantic moment, which would it be?",
    ],
  },

  future: {
    id: "future",
    label: "Future",
    gradient: "var(--gradient-future)",
    color: "var(--future)",
    questions: [
      "Where do you see yourself five years from now?",
      "What is one dream you are determined to achieve?",
      "What kind of lifestyle do you want in the future?",
      "What skills do you want to improve over time?",
      "What is your biggest goal this year?",
      "If money were not a problem, what would you do with your life?",
      "What type of person do you hope to become?",
      "What fears do you have about the future?",
      "What motivates you to keep moving forward?",
      "What legacy would you like to leave behind?",
    ],
  },

  past: {
    id: "past",
    label: "Past",
    gradient: "var(--gradient-past)",
    color: "var(--past)",
    questions: [
      "What is your happiest childhood memory?",
      "What mistake taught you the most valuable lesson?",
      "Who influenced you the most growing up?",
      "What is something from your past you still think about often?",
      "Have you ever lost a friendship that mattered deeply to you?",
      "What was the most difficult period of your life?",
      "What achievement from your past are you most proud of?",
      "What is something you wish you had done differently?",
      "What memory always makes you smile?",
      "What experience shaped who you are today?",
    ],
  },

  money: {
    id: "money",
    label: "Money",
    gradient: "var(--gradient-money)",
    color: "var(--money)",
    questions: [
      "What does financial success mean to you?",
      "What is the smartest purchase you’ve ever made?",
      "What is your biggest financial goal right now?",
      "Are you more of a saver or a spender?",
      "What would you do if you suddenly became rich?",
      "What is one thing you regret spending money on?",
      "Do you think money can buy happiness? Why or why not?",
      "What financial habit would you like to improve?",
      "What is your dream job or business idea?",
      "What would you prioritize first if you earned twice your current income?",
    ],
  },
};

export const CATEGORY_ORDER: CategoryId[] = [
  "love",
  "future",
  "past",
  "money",
];