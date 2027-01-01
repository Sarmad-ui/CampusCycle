
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Bike, LayoutDashboard, BarChart3, BrainCircuit,
  Database, RefreshCw, Clock, CalendarDays,
  TrendingUp, Activity, Menu, X, Search,
  ArrowUpRight, CloudSun, AlertCircle, MessageCircle
} from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, BarChart, Bar
} from "recharts";

import "./App.css";
import Chatbot from "./Chatbot";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function App() 
{
  const [page, setPage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [kpis, setKpis] = useState(null);
  const [hourly, setHourly] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [records, setRecords] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    start_date: "",
    end_date: "",
    season: "",
    weather: "",
    workingday: ""
  });

  const [predictionInput, setPredictionInput] = useState({
    datetime: "2012-06-15T08:00",
    season: "2",
    holiday: "0",
    weather: "1",
    workingday: "1",
    temp: "25",
    humidity: "60",
    windspeed: "10"
  });

  const [prediction, setPrediction] = useState(null);
  const [predictLoading, setPredictLoading] = useState(false);
  const [predictError, setPredictError] = useState("");

  const [search, setSearch] = useState("");

  const getParams = () => {
    const params = {};

    Object.keys(filters).forEach((key) => {
      if (filters[key] !== "") {
        params[key] = filters[key];
      }
    });

    return params;
  };

  const getArray = (data) => {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.records)) return data.records;
  if (Array.isArray(data.hourly_trends)) return data.hourly_trends;
  if (Array.isArray(data.monthly_trends)) return data.monthly_trends;
  if (Array.isArray(data.heatmap)) return data.heatmap;

  const arrayValue = Object.values(data).find(
    (value) => Array.isArray(value)
  );

  return arrayValue || [];
};

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const params = getParams();

      const results = await Promise.all([
        axios.get(`${API}/kpis`, { params }),
        axios.get(`${API}/trends/hourly`, { params }),
        axios.get(`${API}/trends/monthly`, { params }),
        axios.get(`${API}/heatmap`, { params })
      ]);

      setKpis(results[0].data);
      setHourly(getArray(results[1].data));
      setMonthly(getArray(results[2].data));
      setHeatmap(getArray(results[3].data));
    } catch (err) {
      setError("Could not load analytics. Check that FastAPI is running.");
    } finally {
      setLoading(false);
    }
  };

  const loadRecords = async () => {
    try {
      const response = await axios.get(`${API}/records`, {
        params: {
          ...getParams(),
          limit: 100,
          offset: 0
        }
      });

      setRecords(getArray(response.data));
      setTotalRecords(response.data.total_records ?? response.data.total ?? 0);
    } catch (err) {
      setError("Could not load dataset records.");
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (page === "Records") {
      loadRecords();
    }
  }, [page]);

  const applyFilters = () => {
    loadDashboard();

    if (page === "Records") {
      loadRecords();
    }
  };

  
const clearFilters = async () => {
  const emptyFilters = {
    start_date: "",
    end_date: "",
    season: "",
    weather: "",
    workingday: ""
  };

  setFilters(emptyFilters);

  try {
    setLoading(true);
    setError("");

    const results = await Promise.all([
      axios.get(`${API}/kpis`),
      axios.get(`${API}/trends/hourly`),
      axios.get(`${API}/trends/monthly`),
      axios.get(`${API}/heatmap`)
    ]);

    setKpis(results[0].data);
    setHourly(getArray(results[1].data));
    setMonthly(getArray(results[2].data));
    setHeatmap(getArray(results[3].data));

    if (page === "Records") {
      await loadRecords();
    }
  } catch (err) {
    setError("Could not reload the unfiltered data.");
  } finally {
    setLoading(false);
  }
};


  const updateFilter = (key, value) => {
    setFilters((old) => ({
      ...old,
      [key]: value
    }));
  };

  const updatePrediction = (key, value) => {
    setPredictionInput((old) => ({
      ...old,
      [key]: value
    }));
  };

  const makePrediction = async (e) => {
    e.preventDefault();

    try {
      setPredictLoading(true);
      setPredictError("");
      setPrediction(null);

      const payload = {
        datetime: predictionInput.datetime.replace("T", " "),
        season: Number(predictionInput.season),
        holiday: Number(predictionInput.holiday),
        weather: Number(predictionInput.weather),
        workingday: Number(predictionInput.workingday),
        temp: Number(predictionInput.temp),
        humidity: Number(predictionInput.humidity),
        windspeed: Number(predictionInput.windspeed)
      };

      const response = await axios.post(`${API}/predict`, payload);
      setPrediction(response.data.predicted_rentals ?? response.data.prediction ?? response.data);
    } catch (err) {
      setPredictError(
        err.response?.data?.detail || "Prediction failed. Please check your input values."
      );
    } finally {
      setPredictLoading(false);
    }
  };

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Analytics", icon: BarChart3 },
    { name: "Prediction", icon: BrainCircuit },
    { name: "Records", icon: Database },
    { name: "AI Assistant", icon: MessageCircle }
];

  const cards = [
    {
      title: "Total Rentals",
      value: kpis?.total_rentals != null
        ? Number(kpis.total_rentals).toLocaleString()
        : "-",
      icon: Bike,
      color: "blue",
      detail: "Total recorded rentals"
    },
    {
      title: "Average Hourly",
      value: kpis?.average_hourly_rentals != null
        ? Number(kpis.average_hourly_rentals).toFixed(2)
        : "-",
      icon: Clock,
      color: "purple",
      detail: "Rentals per hour"
    },
    {
      title: "Average Daily",
      value: kpis?.average_daily_rentals != null
        ? Number(kpis.average_daily_rentals).toFixed(2)
        : "-",
      icon: TrendingUp,
      color: "green",
      detail: "Rentals per day"
    },
    {
      title: "Busiest Hour",
      value: kpis?.busiest_hour || "-",
      icon: Activity,
      color: "orange",
      detail: "Peak rental hour"
    },
    {
      title: "Busiest Month",
      value: kpis?.busiest_month || "-",
      icon: CalendarDays,
      color: "pink",
      detail: "Peak rental month"
    }
  ];

  const filteredRecords = records.filter((record) =>
    JSON.stringify(record).toLowerCase().includes(search.toLowerCase())
  );

 const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const getHeatValue = (day, hour) => {
    const item = heatmap.find(
      (row) => Number(row.weekday_number) === day && Number(row.hour) === hour
    );
    return item ? Number(item.average_rentals) : 0;
  };

  const maxHeat = Math.max(
    1,
    ...heatmap.map((item) => Number(item.average_rentals || 0))
  );

  const formatNumber = (value) => Number(value || 0).toLocaleString();

  return (
    <div className="app-layout">

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo"><Bike size={27} /></div>
          <div>
            <h2>CampusCycle</h2>
            <span>Demand Intelligence</span>
          </div>
          <button className="close-menu" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <p className="nav-label">WORKSPACE</p>

        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`nav-item ${page === item.name ? "nav-active" : ""}`}
              onClick={() => {
                setPage(item.name);
                setMobileMenu(false);
                setError("");
              }}
            >
              <Icon size={19} />
              {item.name}
              {page === item.name && <span className="nav-indicator" />}
            </button>
          );
        })}

        <div className="sidebar-footer">
          <div className="status-dot" />
          <div>
            <strong>System connected</strong>
            <span>CampusCycle API</span>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <main className="main-area">

        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-toggle" onClick={() => setMobileMenu(true)}>
              <Menu size={23} />
            </button>
            <div>
              <h1>{page}</h1>
              <p>CampusCycle / {page}</p>
            </div>
          </div>

          {page !== "AI Assistant" && (
  <button className="refresh-btn" onClick={loadDashboard}>
    <RefreshCw size={16} />
    Refresh
  </button>
)}
        </header>

        {error && (
          <div className="error-banner">
            <AlertCircle size={18} />
            {error}
            <button onClick={() => setError("")}>Dismiss</button>
          </div>
        )}

        {(page === "Dashboard" || page === "Analytics") && (
          <section className="filter-panel">
            <div className="filter-heading">
              <div>
                <h3>Data Filters</h3>
                <p>Explore demand using different conditions</p>
              </div>
              <button className="clear-btn" onClick={clearFilters}>Clear filters</button>
            </div>

            <div className="filter-grid">
              <label>
                Start date
                <input
                  type="date"
                  value={filters.start_date}
                  onChange={(e) => updateFilter("start_date", e.target.value)}
                />
              </label>

              <label>
                End date
                <input
                  type="date"
                  value={filters.end_date}
                  min={filters.start_date || undefined}
                  onChange={(e) => updateFilter("end_date", e.target.value)}
                />
              </label>

              <label>
                Season
                <select value={filters.season} onChange={(e) => updateFilter("season", e.target.value)}>
                  <option value="">All seasons</option>
                  <option value="1">Spring</option>
                  <option value="2">Summer</option>
                  <option value="3">Fall</option>
                  <option value="4">Winter</option>
                </select>
              </label>

              <label>
                Weather
                <select value={filters.weather} onChange={(e) => updateFilter("weather", e.target.value)}>
                  <option value="">All weather</option>
                  <option value="1">Clear</option>
                  <option value="2">Mist / Cloudy</option>
                  <option value="3">Light Rain / Snow</option>
                  <option value="4">Heavy Rain / Snow</option>
                </select>
              </label>

              <label>
                Working day
                <select value={filters.workingday} onChange={(e) => updateFilter("workingday", e.target.value)}>
                  <option value="">All days</option>
                  <option value="1">Working day</option>
                  <option value="0">Non-working day</option>
                </select>
              </label>

              <button className="apply-btn" onClick={applyFilters}>
                Apply filters
              </button>
            </div>
          </section>
        )}

        {page === "Dashboard" && (
          <>
            <section className="hero">
              <div className="hero-text">
                <span className="hero-tag">BICYCLE DEMAND INTELLIGENCE</span>
                <h2>Understand demand.<br />Make smarter decisions.</h2>
                <p>Explore bicycle rental activity, discover demand patterns and predict future rental requirements.</p>
                <button onClick={() => setPage("Analytics")}>
                  Explore analytics <ArrowUpRight size={17} />
                </button>
              </div>
              <div className="hero-art">
                <Bike size={116} strokeWidth={1.2} />
                <div className="hero-circle circle-one" />
                <div className="hero-circle circle-two" />
              </div>
            </section>

            <div className="section-title">
              <div>
                <h2>Performance Overview</h2>
                <p>Your bicycle rental business at a glance</p>
              </div>
              <span className="live-label"><span /> LIVE DATA</span>
            </div>

            {loading ? (
              <div className="loading-box">Loading dashboard data...</div>
            ) : (
              <section className="kpi-grid">
                {cards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div className="kpi-card" key={card.title}>
                      <div className="kpi-card-top">
                        <div className={`kpi-icon ${card.color}`}><Icon size={21} /></div>
                        <span className="kpi-detail">{card.detail}</span>
                      </div>
                      <h3>{card.value}</h3>
                      <p>{card.title}</p>
                    </div>
                  );
                })}
              </section>
            )}

            <section className="chart-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Hourly Rental Demand</h3>
                    <p>Average rentals across the day</p>
                  </div>
                  <span className="chart-badge">24 HOURS</span>
                </div>

                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={hourly}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                      <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="average_rentals"
                        name="Average rentals"
                        stroke="#159b91"
                        strokeWidth={3}
                        dot={false}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Monthly Rental Demand</h3>
                    <p>Total rentals by month</p>
                  </div>
                  <span className="chart-badge">MONTHLY</span>
                </div>

                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthly}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                      <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="total_rentals" name="Total rentals" fill="#6476d8" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </>
        )}

        {page === "Analytics" && (
          <>
            <div className="section-title page-section-title">
              <div>
                <h2>Demand Analytics</h2>
                <p>Detailed patterns across hours, months and weekdays</p>
              </div>
            </div>

            <section className="chart-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Hourly Demand Analysis</h3>
                    <p>Average bicycle rentals for each hour</p>
                  </div>
                </div>
                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={hourly}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="average_rentals" name="Average rentals" stroke="#159b91" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Monthly Demand Analysis</h3>
                    <p>Total bicycle rentals by month</p>
                  </div>
                </div>
                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthly}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="total_rentals" name="Total rentals" fill="#6476d8" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            <div className="panel heatmap-panel">
              <div className="panel-heading">
                <div>
                  <h3>Demand Heatmap</h3>
                  <p>Average rentals by weekday and hour</p>
                </div>
                <span className="chart-badge">7 × 24</span>
              </div>

              <div className="heatmap-scroll">
                <div className="heatmap">
                  <div className="heat-row heat-header">
                    <div className="day-label">Day / Hour</div>
                    {Array.from({ length: 24 }, (_, hour) => (
                      <div className="heat-hour" key={hour}>{hour}</div>
                    ))}
                  </div>

                  {weekdays.map((day, index) => (
                    <div className="heat-row" key={day}>
                      <div className="day-label">{day}</div>
                      {Array.from({ length: 24 }, (_, hour) => {
                        const value = getHeatValue(index, hour);
                        const intensity = value / maxHeat;

                        return (
                          <div
                            key={hour}
                            className="heat-cell"
                            title={`${day}, ${hour}:00 — ${value.toFixed(1)} average rentals`}
                            style={{
                              backgroundColor: `rgba(13, 153, 143, ${0.08 + intensity * 0.88})`
                            }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <p className="heatmap-note">Darker cells represent higher average rental demand.</p>
            </div>
          </>
        )}

        {page === "Prediction" && (
          <>
            <div className="section-title page-section-title">
              <div>
                <h2>Bicycle Demand Prediction</h2>
                <p>Estimate rental demand using your trained machine learning model</p>
              </div>
            </div>

            <div className="prediction-layout">
              <form className="panel prediction-form" onSubmit={makePrediction}>
                <div className="panel-heading">
                  <div>
                    <h3>Prediction Parameters</h3>
                    <p>Enter the conditions for your prediction</p>
                  </div>
                  <BrainCircuit size={24} color="#159b91" />
                </div>

                <div className="prediction-grid">
                  <label>
                    Date and time
                    <input
                      type="datetime-local"
                      required
                      value={predictionInput.datetime}
                      onChange={(e) => updatePrediction("datetime", e.target.value)}
                    />
                  </label>

                  <label>
                    Season
                    <select value={predictionInput.season} onChange={(e) => updatePrediction("season", e.target.value)}>
                      <option value="1">Spring</option>
                      <option value="2">Summer</option>
                      <option value="3">Fall</option>
                      <option value="4">Winter</option>
                    </select>
                  </label>

                  <label>
                    Weather condition
                    <select value={predictionInput.weather} onChange={(e) => updatePrediction("weather", e.target.value)}>
                      <option value="1">Clear / Few clouds</option>
                      <option value="2">Mist / Cloudy</option>
                      <option value="3">Light rain / snow</option>
                      <option value="4">Heavy rain / snow</option>
                    </select>
                  </label>

                  <label>
                    Holiday
                    <select value={predictionInput.holiday} onChange={(e) => updatePrediction("holiday", e.target.value)}>
                      <option value="0">No</option>
                      <option value="1">Yes</option>
                    </select>
                  </label>

                  <label>
                    Working day
                    <select value={predictionInput.workingday} onChange={(e) => updatePrediction("workingday", e.target.value)}>
                      <option value="1">Yes</option>
                      <option value="0">No</option>
                    </select>
                  </label>

                  <label>
                    Temperature (°C)
                    <input type="number" step="0.1" required value={predictionInput.temp} onChange={(e) => updatePrediction("temp", e.target.value)} />
                  </label>

                  <label>
                    Humidity (%)
                    <input type="number" min="0" max="100" step="0.1" required value={predictionInput.humidity} onChange={(e) => updatePrediction("humidity", e.target.value)} />
                  </label>

                  <label>
                    Windspeed
                    <input type="number" min="0" step="0.1" required value={predictionInput.windspeed} onChange={(e) => updatePrediction("windspeed", e.target.value)} />
                  </label>
                </div>

                <button className="predict-btn" type="submit" disabled={predictLoading}>
                  <BrainCircuit size={18} />
                  {predictLoading ? "Calculating..." : "Predict Rental Demand"}
                </button>

                {predictError && <div className="prediction-error">{predictError}</div>}
              </form>

              <div className="prediction-result">
                <div className="result-icon"><TrendingUp size={30} /></div>
                <span className="result-label">PREDICTION RESULT</span>

                {prediction !== null ? (
                  <>
                    <h2>{typeof prediction === "number" ? prediction.toFixed(2) : prediction}</h2>
                    <h3>Estimated bicycle rentals</h3>
                    <p>This is the predicted rental demand for the selected conditions.</p>
                  </>
                ) : (
                  <>
                    <h2>--</h2>
                    <h3>Awaiting prediction</h3>
                    <p>Enter your conditions and click the prediction button to estimate bicycle demand.</p>
                  </>
                )}

                <div className="result-divider" />
                <div className="model-info">
                  <span>Model</span>
                  <strong>Linear Regression</strong>
                </div>
                <div className="model-info">
                  <span>Target</span>
                  <strong>Rental Count</strong>
                </div>
              </div>
            </div>
          </>
        )}

        {page === "Records" && (
          <>
            <div className="section-title page-section-title">
              <div>
                <h2>Dataset Records</h2>
                <p>Explore the bicycle sharing dataset</p>
              </div>
              <div className="record-total">{formatNumber(totalRecords)} records</div>
            </div>

            <div className="panel records-panel">
              <div className="records-toolbar">
                <div className="search-box">
                  <Search size={17} />
                  <input
                    placeholder="Search records..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <button className="refresh-btn" onClick={loadRecords}>
                  <RefreshCw size={15} /> Reload
                </button>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Date and Time</th>
                      <th>Season</th>
                      <th>Holiday</th>
                      <th>Weather</th>
                      <th>Temperature</th>
                      <th>Humidity</th>
                      <th>Wind Speed</th>
                      <th>Rentals</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map((record, index) => (
                      <tr key={index}>
                        <td>{String(record.datetime || "").replace("T", " ").slice(0, 19)}</td>
                        <td>{record.season}</td>
                        <td>{record.holiday}</td>
                        <td>{record.weather}</td>
                        <td>{record.temp}</td>
                        <td>{record.humidity}</td>
                        <td>{record.windspeed}</td>
                        <td><strong>{formatNumber(record.count)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredRecords.length === 0 && (
                  <div className="empty-records">No records found.</div>
                )}
              </div>

              <p className="table-note">Showing up to 100 records from the API.</p>
            </div>
          </>
        )}

	        {page === "AI Assistant" && (
          <Chatbot />
        )}

        <footer className="app-footer">
  	<span>CampusCycle</span> | Bicycle Demand Intelligence System
	</footer>

      </main>
    </div>
  );
}

export default App;
