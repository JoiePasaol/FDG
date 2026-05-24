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
      "What is your ideal date night?",
      "Have you ever had a secret crush on someone?",
      "What makes someone instantly attractive to you?",
      "What is the sweetest thing someone has ever done for you?",
      "Would you choose love or career if forced to pick one?",
      "What is your love language?",
      "How do you usually show affection?",
      "What makes you feel most loved and appreciated?",
      "Have you ever fallen in love unexpectedly?",
      "What song reminds you of love the most?",
    ],
  },

  future: {
    id: "future",
    label: "Future",
    gradient: "var(--gradient-future)",
    color: "var(--future)",
    questions: [
      "What country would you love to visit someday?",
      "What kind of house do you dream of owning?",
      "Do you want to start a family in the future?",
      "What is one habit you want your future self to thank you for?",
      "What is your biggest goal this year?",
      "If money were not a problem, what would you do with your life?",
      "What type of person do you hope to become?",
      "How do you imagine your perfect life at age 40?",
      "What motivates you to keep moving forward?",
      "If you could guarantee success in one area of life, what would it be?",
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
      "What was your most embarrassing moment growing up?",
      "What was the best advice you received when you were younger?",
      "What was the most difficult period of your life?",
      "What achievement from your past are you most proud of?",
      "What old memory would you love to experience again for one day?",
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
      "What would be the first thing you’d buy after winning the lottery?",
      "Do you prefer spending money on experiences or things?",
      "What financial mistake taught you the biggest lesson?",
      "What is one expensive thing you think is worth the price?",
      "If you could start any business, what would it be?",
      "What motivates you more: passion or income?",
      "What is your definition of being “rich”?",
      "Would you retire early if you had enough money?",
      "What is one thing you refuse to spend money on?",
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