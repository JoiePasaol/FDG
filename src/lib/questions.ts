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
      "What is stopping you from loving someone fully?",
      "What feelings have you been keeping inside?",
      "Who cares about you more than you realize?",
      "What kind of love do you need right now?",
      "Who would you talk to if you followed your heart?",
      "How can you take better care of yourself this week?",
      "When did you last feel truly loved?",
      "What does love look like without words?",
      "Who is easy for you to love, and who is difficult?",
      "What heartbreak has taught you an important lesson?",
    ],
  },

  future: {
    id: "future",
    label: "Future",
    gradient: "var(--gradient-future)",
    color: "var(--future)",
    questions: [
      "What would your future self thank you for today?",
      "What fear is holding you back from your goals?",
      "What would make your future self very happy?",
      "What dream are you afraid to say out loud?",
      "What small step can you take today for your future?",
      "Is there a challenge in life you need to go through?",
      "What opportunity are you scared to try?",
      "What do you truly want next in life?",
      "What kind of person do you want to become?",
      "What dream have you stopped believing in?",
    ],
  },

  past: {
    id: "past",
    label: "Past",
    gradient: "var(--gradient-past)",
    color: "var(--past)",
    questions: [
      "What memory do you still think about often?",
      "Who do you need to forgive, including yourself?",
      "What difficult experience made you stronger?",
      "What did you lose that turned out to be good for you?",
      "What old belief do you need to let go of?",
      "What part of your past still deserves respect?",
      "What childhood memory shaped who you are today?",
      "What would you never go back to again?",
      "What younger version of yourself needs kindness?",
      "What hard lesson are you thankful you learned?",
    ],
  },

  money: {
    id: "money",
    label: "Money",
    gradient: "var(--gradient-money)",
    color: "var(--money)",
    questions: [
      "What would you do if money was not a problem?",
      "When do you feel like you don't have enough?",
      "What money mistake are you ready to forgive yourself for?",
      "What does having enough money feel like to you?",
      "What important thing have you avoided spending money on?",
      "Who taught you about money growing up?",
      "What would you buy just to make yourself happy?",
      "What money risk are you curious but afraid to take?",
      "When do you act like money doesn't matter even when it does?",
      "What would a comfortable and happy life look like for you?",
    ],
  },
};

export const CATEGORY_ORDER: CategoryId[] = [
  "love",
  "future",
  "past",
  "money",
];