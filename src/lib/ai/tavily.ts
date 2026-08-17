// Tavily Search API client for trend research

export interface TavilyResult {
  title: string;
  url: string;
  content: string;
  score: number;
  published_date?: string;
}

export interface TavilySearchResponse {
  results: TavilyResult[];
  query: string;
}

export async function searchTavily(
  query: string,
  maxResults = 5
): Promise<TavilyResult[]> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) throw new Error("TAVILY_API_KEY not configured");

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: "basic",
      max_results: maxResults,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Tavily API error (${response.status}): ${text}`);
  }

  const data: TavilySearchResponse = await response.json();
  return data.results || [];
}

export async function searchMultiple(
  queries: string[],
  maxResultsPerQuery = 5
): Promise<TavilyResult[]> {
  const allResults = await Promise.all(
    queries.map((q) => searchTavily(q, maxResultsPerQuery))
  );

  const merged = allResults.flat();

  // Deduplicate by URL
  const seen = new Set<string>();
  return merged.filter((r) => {
    if (seen.has(r.url)) return false;
    seen.add(r.url);
    return true;
  });
}
