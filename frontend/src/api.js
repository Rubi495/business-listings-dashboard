const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`Request failed (${res.status}) for ${path}`);
  return res.json();
}

export const fetchDashboard = async () => {
  const [summary, cities, categories, sources] = await Promise.all([
    get("/dashboard/summary"),
    get("/dashboard/city-wise"),
    get("/dashboard/category-wise?limit=10"),
    get("/dashboard/source-wise"),
  ]);
  return { summary, cities, categories, sources };
};
