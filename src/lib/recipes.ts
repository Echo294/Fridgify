import { supabase } from "../../supabase/supabase";

export async function getRecipeDetails(id: number) {
  const { data, error } = await supabase.functions.invoke("recipe-details", {
    body: { id },
  });

  if (error) throw error;
  return data;
}

export async function getRecipesByIngredients(
  ingredients: string[] | string,
  page = 0,
  pageSize = 20,
) {
  console.log("USING CORRECT FILE");

  const normalizedIngredients = Array.isArray(ingredients)
    ? ingredients
    : ingredients.split(",");

  const result = await supabase.functions.invoke("recipes", {
    body: {
      userIngredients: normalizedIngredients,
      page,
      pageSize,
    },
  });

  console.log("RAW RESULT:", result);

  const { data, error } = result;

  if (error) {
    console.log("REAL ERROR:", error);
    return [];
  }

  return data ?? [];
}

export async function getRecipesForQuiz(query: string, type: string) {
  const result = await supabase.functions.invoke("quiz-search", {
    body: { query, type, number: 10 },
  });

  const { data, error } = result;

  if (error) {
    console.log("QUIZ SEARCH ERROR:", error);
    throw error;
  }

  if (data && data.length > 0) {
    return data;
  }

  // First attempt came back empty — drop the keyword but keep the type
  // filter locked in, so results stay dinner-appropriate.
  console.log("Quiz search empty, retrying with type only");
  const fallback = await supabase.functions.invoke("quiz-search", {
    body: { query: "", type, number: 10 },
  });

  if (fallback.error) {
    console.log("QUIZ SEARCH FALLBACK ERROR:", fallback.error);
    throw fallback.error;
  }

  return fallback.data ?? [];
}
