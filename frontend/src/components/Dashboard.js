import { useEffect, useState } from "react";
import axios from "axios";

const dayMap = {
  1: "Sunday",
  2: "Monday",
  3: "Tuesday",
  4: "Wednesday",
  5: "Thursday",
  6: "Friday",
  7: "Saturday"
};

export default function Dashboard() {
  const [analytics, setAnalytics] = useState([]);
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/posts/analytics")
      .then(res => setAnalytics(res.data))
      .catch(err => console.error(err));
  }, []);

  const getAiSuggestion = () => {
    setLoading(true);

    axios
      .post("http://localhost:5000/api/ai/recommend", {
        analytics
      })
      .then(res => {
        setAiSuggestion(res.data.suggestion);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>📊 Engagement Analytics</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "15px",
          marginTop: "15px"
        }}
      >
        {analytics.map((item, index) => {
          const day = item?._id?.day;
          const hour = item?._id?.hour;
          const engagement = item?.avgEngagement;

          return (
            <div
              key={index}
              style={{
                background: "white",
                padding: "15px",
                borderRadius: "8px",
                boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
              }}
            >
              <h3>
                🕒 {dayMap[day] || "Unknown"} — {hour ?? "?"}:00
              </h3>

              <p>
                <b>Avg Engagement:</b>{" "}
                {typeof engagement === "number"
                  ? engagement.toFixed(1)
                  : "N/A"}
              </p>
            </div>
          );
        })}
      </div>

      {/* AI Button */}
      <div style={{ marginTop: "25px" }}>
        <button
          onClick={getAiSuggestion}
          style={{
            padding: "10px 20px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          🤖 Get AI Recommendation
        </button>
      </div>

      {/* AI Output */}
      {loading && <p>Analyzing with AI...</p>}

      {aiSuggestion && (
        <div
          style={{
            marginTop: "20px",
            background: "#f0f9ff",
            padding: "15px",
            borderRadius: "8px",
            border: "1px solid #93c5fd"
          }}
        >
          <h3>✨ AI Suggestion</h3>
          <pre style={{ whiteSpace: "pre-wrap" }}>
            {aiSuggestion}
          </pre>
        </div>
      )}
      {/* CSV Export */}
<div style={{ marginTop: "15px" }}>
  <a
    href="http://localhost:5000/api/posts/export/csv"
    style={{
      padding: "10px 20px",
      background: "#16a34a",
      color: "white",
      borderRadius: "6px",
      textDecoration: "none",
      display: "inline-block"
    }}
  >
    ⬇ Export Scheduled Posts (CSV)
  </a>
</div>

    </div>
  );
}
