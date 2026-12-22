import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { fetchDashboard } from "./api.js";

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed", "#0891b2", "#db2777", "#65a30d"];

function Card({ title, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <span className="stat-value">{value.toLocaleString()}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function Empty() {
  return <p className="muted">No data yet.</p>;
}

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <main className="page">
        <div className="alert">
          Could not load data: {error}. Is the FastAPI server running on port 8000?
        </div>
      </main>
    );
  }
  if (!data) return <main className="page"><p className="muted">Loading dashboard...</p></main>;

  const { summary, cities, categories, sources } = data;

  return (
    <main className="page">
      <header>
        <h1>Business Listings Dashboard</h1>
        <p className="muted">Aggregated view of the listings stored in MySQL</p>
      </header>

      <div className="stats">
        <Stat label="Total listings" value={summary.total_listings} />
        <Stat label="Cities" value={summary.cities} />
        <Stat label="Categories" value={summary.categories} />
        <Stat label="Sources" value={summary.sources} />
      </div>

      <div className="grid">
        <Card title="City-wise business count">
          {cities.length === 0 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={cities}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" interval={0} angle={-25} textAnchor="end" height={60} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Businesses" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Source-wise business count">
          {sources.length === 0 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie data={sources} dataKey="count" nameKey="label" outerRadius={110} label isAnimationActive={false}>
                  {sources.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Category-wise business count (top 10)">
  {categories.length === 0 ? <Empty /> : (
    <ResponsiveContainer width="100%" height={420}>
      <BarChart
        data={categories}
        layout="vertical"
        margin={{ top: 10, right: 30, left: 20, bottom: 10 }}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />

        <XAxis
          type="number"
          allowDecimals={false}
        />

        <YAxis
          type="category"
          dataKey="label"
          width={120}
          tick={{ fontSize: 12 }}
        />

        <Tooltip />

        <Bar
          dataKey="count"
          name="Businesses"
          fill="#16a34a"
          barSize={22}
          radius={[0, 4, 4, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  )}
</Card>
      </div>
    </main>
  );
}
