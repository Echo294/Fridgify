export type QuizOption = {
  label: string;
  tags: string[];
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: [QuizOption, QuizOption];
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "temp",
    question: "Hot or cold?",
    options: [
      { label: "Hot", tags: ["hot"] },
      { label: "Cold", tags: ["cold"] },
    ],
  },
  {
    id: "flavor",
    question: "Savory or sweet?",
    options: [
      { label: "Savory", tags: ["savory"] },
      { label: "Sweet", tags: ["sweet"] },
    ],
  },
  {
    id: "texture",
    question: "Soft or crunchy?",
    options: [
      { label: "Soft", tags: ["soft"] },
      { label: "Crunchy", tags: ["crunchy"] },
    ],
  },
  {
    id: "weight",
    question: "Light or heavy?",
    options: [
      { label: "Light", tags: ["light"] },
      { label: "Heavy", tags: ["heavy"] },
    ],
  },
  {
    id: "spice",
    question: "Spicy or mild?",
    options: [
      { label: "Spicy", tags: ["spicy"] },
      { label: "Mild", tags: ["mild"] },
    ],
  },
  {
    id: "portion",
    question: "Quick bite or full meal?",
    options: [
      { label: "Quick bite", tags: ["snack"] },
      { label: "Full meal", tags: ["meal"] },
    ],
  },
];

// Maps each tag to a keyword. Only the single most flavor-distinctive tag
// gets used as the search query — combining multiple keywords narrows
// Spoonacular's results too aggressively and often returns nothing.
const TAG_TO_KEYWORD: Record<string, string> = {
  hot: "",
  cold: "cold",
  savory: "",
  sweet: "",
  soft: "",
  crunchy: "crispy",
  light: "",
  heavy: "hearty",
  spicy: "spicy",
  mild: "",
  snack: "",
  meal: "",
};

// Priority order — if multiple tags have keywords, prefer the earlier one.
const KEYWORD_PRIORITY = ["spicy", "cold", "crispy", "hearty"];

export type QuizSearchParams = {
  query: string;
  type: string;
};

export function buildQuizSearch(
  answers: Record<string, string[]>,
): QuizSearchParams {
  const allTags = Object.values(answers).flat();

  const availableKeywords = allTags
    .map((tag) => TAG_TO_KEYWORD[tag])
    .filter((kw) => kw && kw.length > 0);

  // Pick just one keyword, in priority order, to keep the search broad
  // enough to actually return results.
  const query =
    KEYWORD_PRIORITY.find((kw) => availableKeywords.includes(kw)) ?? "";

  let type = "";
  if (allTags.includes("sweet")) {
    type = "dessert";
  } else if (allTags.includes("snack")) {
    type = "snack";
  } else if (allTags.includes("meal")) {
    type = "main course";
  }

  return { query, type };
}
