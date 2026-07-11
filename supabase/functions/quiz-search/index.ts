declare const Deno:
  | { env?: { get(key: string): string | undefined } }
  | undefined;

import { serve } from "https://deno.land/std@0.214.0/http/server.ts";

serve(async (req: Request): Promise<Response> => {
  let body: any = {};
  try {
    body = await req.json();
  } catch (e) {
    console.log("JSON PARSE ERROR:", e);
  }

  const query = body.query ?? "";
  const type = body.type ?? "";
  const number = body.number ?? 10;

  const apiKey =
    (typeof Deno !== "undefined"
      ? Deno.env?.get("spoonacular_key")
      : undefined) ?? "";

  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "Missing Spoonacular API key" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const params = new URLSearchParams({
    apiKey,
    number: String(number),
    addRecipeInformation: "false",
  });

  if (query) params.set("query", query);
  if (type) params.set("type", type);

  const url = `https://api.spoonacular.com/recipes/complexSearch?${params.toString()}`;

  console.log("QUIZ SEARCH QUERY:", query, "TYPE:", type);

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      console.log("SPOONACULAR ERROR:", data);
      return new Response(
        JSON.stringify({ error: "Spoonacular API error", details: data }),
        {
          status: response.status,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Normalize to a plain array of {id, title, image}, matching what
    // RecipeCard expects
    const results = (data.results ?? []).map((r: any) => ({
      id: r.id,
      title: r.title,
      image: r.image,
    }));

    return new Response(JSON.stringify(results), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.log("FETCH ERROR:", err);
    return new Response(
      JSON.stringify({ error: "Server error", details: String(err) }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
