
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  fetchDashboard,
  fetchListings,
  fetchFilterOptions,
} from "./api.js";

const COLORS = [
  "#6366f1", "#06b6d4", "#10b981", "#f59e0b",
  "#ec4899", "#8b5cf6", "#14b8a6", "#f97316",
];

const NAVIGATION = [
  { id: "dashboard", icon: "⌂", label: "Dashboard" },
  { id: "analytics", icon: "◷", label: "Analytics" },
  { id: "listings", icon: "▤", label: "Business Listings" },
  { id: "reports", icon: "▥", label: "Business Reports" },
];

function StatCard({ label, value, icon, description }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <h2 className="stat-value">
        {Number(value || 0).toLocaleString()}
      </h2>
      <p className="stat-description">{description}</p>
    </div>
  );
}

function ChartCard({ title, subtitle, children, className = "" }) {
  return (
    <section className={`dashboard-card ${className}`}>
      <div className="chart-heading">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function EmptyState() {
  return <p className="empty-state">No data available.</p>;
}

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState("dashboard");

  const [theme, setTheme] = useState(
    () => localStorage.getItem("dashboard-theme") || "light"
  );

  // Listings state
  const [listings, setListings] = useState([]);
  const [listingsTotal, setListingsTotal] = useState(0);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [listingsError, setListingsError] = useState("");

  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const [source, setSource] = useState("");

  const [filterOptions, setFilterOptions] = useState({
    cities: [],
    categories: [],
    sources: [],
  });

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [exporting, setExporting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("dashboard-theme", theme);
  }, [theme]);

  // Load dashboard data
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchDashboard();
      setData(result);
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Load filter dropdown options
  useEffect(() => {
    let active = true;

    fetchFilterOptions()
      .then((result) => {
        if (active) setFilterOptions(result);
      })
      .catch((err) => {
        console.error("Unable to load filter options:", err);
      });

    return () => {
      active = false;
    };
  }, []);

  // Load listings
  useEffect(() => {
    if (activeTab !== "listings") return;

    let active = true;

    const loadListings = async () => {
      try {
        setListingsLoading(true);
        setListingsError("");

        const result = await fetchListings({
          q: search,
          city,
          category,
          source,
          skip: (page - 1) * pageSize,
          limit: pageSize,
        });

        if (active) {
          setListings(result.items);
          setListingsTotal(result.total);
        }
      } catch (err) {
        if (active) {
          setListingsError(err.message || "Unable to load listings.");
        }
      } finally {
        if (active) setListingsLoading(false);
      }
    };

    loadListings();

    return () => {
      active = false;
    };
  }, [
    activeTab,
    search,
    city,
    category,
    source,
    page,
    refreshKey,
  ]);

  const toggleTheme = () => {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    );
  };

  const refreshAll = () => {
    loadData();
    setRefreshKey((current) => current + 1);
  };

  const resetFilters = () => {
    setSearch("");
    setCity("");
    setCategory("");
    setSource("");
    setPage(1);
  };

  // Export aggregated reports
  const downloadReport = () => {
    if (!data) return;

    const rows = [
      ["Report Type", "Name", "Business Count"],
      ...data.cities.map((item) => ["City", item.label, item.count]),
      ...data.categories.map((item) => [
        "Category", item.label, item.count,
      ]),
      ...data.sources.map((item) => ["Source", item.label, item.count]),
    ];

    downloadCSV(rows, "business-listings-report.csv");
  };

  // Export all filtered listings
  const exportListings = async () => {
    try {
      setExporting(true);
      setListingsError("");

      const firstPage = await fetchListings({
        q: search,
        city,
        category,
        source,
        skip: 0,
        limit: 100,
      });

      const allItems = [...firstPage.items];

      for (let offset = 100; offset < firstPage.total; offset += 100) {
        const result = await fetchListings({
          q: search,
          city,
          category,
          source,
          skip: offset,
          limit: 100,
        });

        allItems.push(...result.items);
      }

      const rows = [
        [
          "ID",
          "Business Name",
          "Category",
          "City",
          "Address",
          "Phone",
          "Source",
          "Created At",
        ],
        ...allItems.map((item) => [
          item.id,
          item.business_name,
          item.category,
          item.city,
          item.address,
          item.phone,
          item.source,
          item.created_at,
        ]),
      ];

      downloadCSV(rows, "business-listings-data.csv");
    } catch (err) {
      setListingsError(`Export failed: ${err.message}`);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <main className="loading-screen">
        <div className="loader"></div>
        <p>Loading business analytics...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="error-screen">
        <div className="error-card">
          <h2>Unable to load dashboard</h2>
          <p>{error}</p>
          <p>Check that your FastAPI backend is running on port 8000.</p>
          <button onClick={loadData}>Try again</button>
        </div>
      </main>
    );
  }

  if (!data) return null;

  const { summary, cities, categories, sources } = data;
  const totalPages = Math.ceil(listingsTotal / pageSize);
  const currentPage = Math.min(page, Math.max(totalPages, 1));

  const activePage = NAVIGATION.find(
    (item) => item.id === activeTab
  );

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">B</div>
          <div>
            <h2>BizAnalytics</h2>
            <span>Business Intelligence</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-heading">MAIN MENU</p>

          {NAVIGATION.map((item) => (
            <button
              key={item.id}
              className={`sidebar-link ${
                activeTab === item.id ? "active" : ""
              }`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {activeTab === item.id && (
                <span className="nav-active-indicator"></span>
              )}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">B</div>
            <div>
              <strong>Business Admin</strong>
              <span>Administrator</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">MAIN MENU</p>
            <h1>{activePage?.label}</h1>
          </div>

          <div className="topbar-actions">
            <span className="live-status">
              <span className="status-dot"></span>
              Live data
            </span>

            <button className="theme-toggle" onClick={toggleTheme}>
              {theme === "light" ? "🌙 Dark mode" : "☀️ Light mode"}
            </button>

            <button className="theme-toggle" onClick={refreshAll}>
              ↻ Refresh
            </button>
          </div>
        </header>

        {/* DASHBOARD */}
        {activeTab === "dashboard" && (
          <>
            <section className="welcome-section dashboard-welcome">
              <div>
                <span className="eyebrow">OVERVIEW</span>
                <h2>Welcome to your business dashboard</h2>
                <p>
                  Monitor your business directory and get a quick overview
                  of your database.
                </p>
              </div>

              <div className="data-source-label">
                <span>●</span> MySQL connected
              </div>
            </section>

            <section className="stats-grid">
              <StatCard
                label="Total Listings"
                value={summary.total_listings}
                icon="▤"
                description="Business records stored"
              />
              <StatCard
                label="Cities Covered"
                value={summary.cities}
                icon="⌖"
                description="Locations represented"
              />
              <StatCard
                label="Categories"
                value={summary.categories}
                icon="▦"
                description="Business categories"
              />
              <StatCard
                label="Data Sources"
                value={summary.sources}
                icon="⇄"
                description="Sources represented"
              />
            </section>

            <section className="dashboard-section-heading">
              <div>
                <h2>Database Overview</h2>
                <p>A quick look at your business listing data.</p>
              </div>
            </section>

            <section className="charts-grid">
              <ChartCard
                title="Listings by City"
                subtitle="Business records across locations"
              >
                <CityChart cities={cities} />
              </ChartCard>

              <ChartCard
                title="Source Distribution"
                subtitle="Records grouped by data source"
              >
                <SourceChart sources={sources} />
              </ChartCard>
            </section>

            <ChartCard
              title="Top Business Categories"
              subtitle="Most common categories in your database"
            >
              <CategoryChart categories={categories} />
            </ChartCard>
          </>
        )}

        {/* ANALYTICS */}
        {activeTab === "analytics" && (
          <>
            <section className="welcome-section">
              <div>
                <span className="eyebrow">DATA INSIGHTS</span>
                <h2>Explore your business data</h2>
                <p>
                  Compare geographical coverage, category concentration
                  and the distribution of your listings.
                </p>
              </div>
            </section>

            <section className="analytics-highlight-grid">
              <div className="analytics-highlight">
                <span>Largest city dataset</span>
                <h2>{cities[0]?.label || "—"}</h2>
                <p>
                  {Number(cities[0]?.count || 0).toLocaleString()} listings
                </p>
              </div>

              <div className="analytics-highlight">
                <span>Leading category</span>
                <h2>{categories[0]?.label || "—"}</h2>
                <p>
                  {Number(categories[0]?.count || 0).toLocaleString()} listings
                </p>
              </div>

              <div className="analytics-highlight">
                <span>Largest data source</span>
                <h2>{sources[0]?.label || "—"}</h2>
                <p>
                  {Number(sources[0]?.count || 0).toLocaleString()} listings
                </p>
              </div>
            </section>

            <ChartCard
              title="City Comparison"
              subtitle="Compare the number of businesses across cities"
            >
              <CityChart cities={cities} />
            </ChartCard>

            <section className="charts-grid">
              <ChartCard
                title="Category Distribution"
                subtitle="Share of the top business categories"
              >
                <CategoryPieChart categories={categories} />
              </ChartCard>

              <ChartCard
                title="Category Ranking"
                subtitle="Ranked by number of business listings"
              >
                <CategoryChart categories={categories} />
              </ChartCard>
            </section>
          </>
        )}

        {/* BUSINESS LISTINGS */}
        {activeTab === "listings" && (
          <>
            <section className="welcome-section">
              <div>
                <span className="eyebrow">DIRECTORY MANAGEMENT</span>
                <h2>Explore business records</h2>
                <p>
                  Search, filter and export the businesses stored in MySQL.
                </p>
              </div>

              <button
                className="download-button"
                onClick={exportListings}
                disabled={exporting || listingsTotal === 0}
              >
                {exporting ? "Exporting..." : "↓ Export Listings CSV"}
              </button>
            </section>

            <section className="stats-grid listings-stats-grid">
              <StatCard
                label="Matching Listings"
                value={listingsTotal}
                icon="▤"
                description="Records matching your filters"
              />
              <StatCard
                label="Total Database Records"
                value={summary.total_listings}
                icon="▦"
                description="All stored business records"
              />
            </section>

            <section className="dashboard-card listings-card">
              <div className="chart-heading">
                <div>
                  <h3>Business Directory</h3>
                  <p>Search and filter your business records.</p>
                </div>
              </div>

              <div className="listing-filters">
                <input
                  type="search"
                  className="listing-search"
                  placeholder="Search business name, address or phone..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />

                <select
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Cities</option>
                  {filterOptions.cities.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>

                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Categories</option>
                  {filterOptions.categories.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>

                <select
                  value={source}
                  onChange={(e) => {
                    setSource(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Sources</option>
                  {filterOptions.sources.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>

                <button className="reset-button" onClick={resetFilters}>
                  Reset
                </button>
              </div>

              {listingsError && (
                <p className="listings-error">{listingsError}</p>
              )}

              {listingsLoading ? (
                <div className="listings-loading">
                  <div className="loader"></div>
                  <p>Loading business listings...</p>
                </div>
              ) : (
                <>
                  <div className="listing-table-wrapper">
                    <table className="listing-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Business Name</th>
                          <th>Category</th>
                          <th>City</th>
                          <th>Address</th>
                          <th>Phone</th>
                          <th>Source</th>
                        </tr>
                      </thead>

                      <tbody>
                        {listings.length > 0 ? (
                          listings.map((item) => (
                            <tr key={item.id}>
                              <td>{item.id}</td>
                              <td className="business-name-cell">
                                {item.business_name}
                              </td>
                              <td>
                                <span className="category-badge">
                                  {item.category}
                                </span>
                              </td>
                              <td>{item.city}</td>
                              <td>{item.address || "—"}</td>
                              <td>{item.phone || "—"}</td>
                              <td>{item.source}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="7" className="no-listings">
                              No matching business listings found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="listing-pagination">
                    <span>
                      Showing{" "}
                      {listingsTotal === 0
                        ? 0
                        : (currentPage - 1) * pageSize + 1}
                      {" "}to{" "}
                      {Math.min(currentPage * pageSize, listingsTotal)}
                      {" "}of {listingsTotal} records
                    </span>

                    <div className="pagination-actions">
                      <button
                        disabled={currentPage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        ← Previous
                      </button>

                      <span>
                        Page {currentPage} of {Math.max(totalPages, 1)}
                      </span>

                      <button
                        disabled={
                          currentPage >= totalPages || totalPages === 0
                        }
                        onClick={() => setPage((p) => p + 1)}
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
          </>
        )}

        {/* BUSINESS REPORTS */}
        {activeTab === "reports" && (
          <>
            <section className="welcome-section">
              <div>
                <span className="eyebrow">REPORT CENTER</span>
                <h2>Business data reports</h2>
                <p>
                  Review aggregated database statistics and download
                  your reports.
                </p>
              </div>

              <button className="download-button" onClick={downloadReport}>
                ↓ Export CSV Report
              </button>
            </section>

            <section className="stats-grid">
              <StatCard
                label="Total Records"
                value={summary.total_listings}
                icon="▤"
                description="Records in the database"
              />
              <StatCard
                label="Cities"
                value={summary.cities}
                icon="⌖"
                description="Locations in the report"
              />
              <StatCard
                label="Categories"
                value={summary.categories}
                icon="▦"
                description="Business types recorded"
              />
              <StatCard
                label="Sources"
                value={summary.sources}
                icon="⇄"
                description="Data sources represented"
              />
            </section>

            <ChartCard
              title="Geographical Report"
              subtitle="Business listing count by city"
            >
              <CityChart cities={cities} />
              <ReportTable rows={cities} />
            </ChartCard>

            <ChartCard
              title="Category Report"
              subtitle="Business counts across the top categories"
            >
              <CategoryChart categories={categories} />
              <ReportTable rows={categories} />
            </ChartCard>

            <ChartCard
              title="Source Report"
              subtitle="Business listings grouped by source"
            >
              <SourceChart sources={sources} />
              <ReportTable rows={sources} />
            </ChartCard>
          </>
        )}

        <footer className="dashboard-footer">
          <span>BizAnalytics · Business Listings Dashboard</span>
          <span>FastAPI · MySQL · React</span>
        </footer>
      </main>
    </div>
  );
}

// CSV download helper
function downloadCSV(rows, filename) {
  const csv = rows
    .map((row) =>
      row
        .map((value) =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        )
        .join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

// City chart
function CityChart({ cities }) {
  if (!cities.length) return <EmptyState />;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={cities}
        margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="var(--chart-grid)"
        />
        <XAxis
          dataKey="label"
          tick={{ fill: "var(--muted)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fill: "var(--muted)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip />
        <Bar
          dataKey="count"
          name="Businesses"
          fill="#6366f1"
          radius={[7, 7, 0, 0]}
          barSize={45}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Source donut chart
function SourceChart({ sources }) {
  if (!sources.length) return <EmptyState />;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={sources}
          dataKey="count"
          nameKey="label"
          cx="50%"
          cy="45%"
          outerRadius={95}
          innerRadius={55}
          paddingAngle={4}
          label
        >
          {sources.map((item, index) => (
            <Cell
              key={`${item.label}-${index}`}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

// Category horizontal bar chart
function CategoryChart({ categories }) {
  if (!categories.length) return <EmptyState />;

  return (
    <ResponsiveContainer width="100%" height={380}>
      <BarChart
        data={categories}
        layout="vertical"
        margin={{ top: 10, right: 25, left: 15, bottom: 10 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          horizontal={false}
          stroke="var(--chart-grid)"
        />
        <XAxis
          type="number"
          allowDecimals={false}
          tick={{ fill: "var(--muted)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={125}
          tick={{ fill: "var(--muted)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip />
        <Bar
          dataKey="count"
          name="Businesses"
          fill="#10b981"
          radius={[0, 6, 6, 0]}
          barSize={20}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Category donut chart
function CategoryPieChart({ categories }) {
  if (!categories.length) return <EmptyState />;

  return (
    <ResponsiveContainer width="100%" height={340}>
      <PieChart>
        <Pie
          data={categories}
          dataKey="count"
          nameKey="label"
          cx="50%"
          cy="45%"
          outerRadius={105}
          innerRadius={55}
          paddingAngle={2}
        >
          {categories.map((item, index) => (
            <Cell
              key={`${item.label}-${index}`}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

// Report table
function ReportTable({ rows }) {
  if (!rows.length) return <EmptyState />;

  return (
    <div className="report-table-wrapper">
      <table className="report-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Business Count</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td>{Number(row.count).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
