
const BASE = "http://127.0.0.1:8000";

async function get(path) {
  const res = await fetch(`${BASE}${path}`);

  if (!res.ok) {
    throw new Error(`Request failed (${res.status}) for ${path}`);
  }

  return res.json();
}

// Existing dashboard API
export const fetchDashboard = async () => {
  const [summary, cities, categories, sources] = await Promise.all([
    get("/dashboard/summary"),
    get("/dashboard/city-wise"),
    get("/dashboard/category-wise?limit=10"),
    get("/dashboard/source-wise"),
  ]);

  return { summary, cities, categories, sources };
};

// Fetch business listings with search, filters and pagination
export const fetchListings = async ({
  q = "",
  city = "",
  category = "",
  source = "",
  skip = 0,
  limit = 10,
} = {}) => {
  const params = new URLSearchParams();

  if (q.trim()) params.append("q", q.trim());
  if (city) params.append("city", city);
  if (category) params.append("category", category);
  if (source) params.append("source", source);

  params.append("skip", skip);
  params.append("limit", limit);

  return get(`/listings?${params.toString()}`);
};

// Fetch available filter options
export const fetchFilterOptions = async () => {
  const [cities, categories, sources] = await Promise.all([
    get("/dashboard/city-wise"),
    get("/dashboard/category-wise"),
    get("/dashboard/source-wise"),
  ]);

  return {
    cities: cities.map((item) => item.label),
    categories: categories.map((item) => item.label),
    sources: sources.map((item) => item.label),
  };
};
