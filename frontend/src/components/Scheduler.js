import { useEffect, useState, useRef } from "react";
import axios from "axios";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin, { Draggable } from "@fullcalendar/interaction";
import timeGridPlugin from "@fullcalendar/timegrid";
export default function Scheduler() {
  const [posts, setPosts] = useState([]);
  const [message, setMessage] = useState("");
  const scheduledPostsRef = useRef(new Set());

  useEffect(() => {
    axios.get("http://localhost:5000/api/posts")
      .then(res => setPosts(res.data))
      .catch(err => console.error(err));
  }, []);

  // Make posts draggable (only once)
  useEffect(() => {
    const containerEl = document.getElementById("external-posts");
    if (containerEl) {
      new Draggable(containerEl, {
        itemSelector: ".fc-post",
        eventData: (eventEl) => ({
          title: eventEl.getAttribute("data-title"),
          id: eventEl.getAttribute("data-id")
        })
      });
    }
  }, []);

  // Handle drop (no duplicates + AI headline)
  const handleDrop = async (info) => {
    const postId = info.event.id;

    // Prevent duplicate events
    if (scheduledPostsRef.current.has(postId)) {
      info.event.remove();
      return;
    }

    scheduledPostsRef.current.add(postId);

    try {
      // 1️⃣ Save scheduled date
      await axios.put(`http://localhost:5000/api/posts/${postId}/schedule`, {
        scheduledAt: info.event.start
      });

      // 2️⃣ Get AI headline
      const aiRes = await axios.post(
        "http://localhost:5000/api/ai/headline",
        {
          topic: info.event.title,
          platform: "Twitter"
        }
      );

      info.event.setProp("title", aiRes.data.headline);

      setMessage("✅ Post scheduled with AI headline");

    } catch (err) {
      console.error(err);
      setMessage("❌ Scheduling failed");
      info.event.remove();
      scheduledPostsRef.current.delete(postId);
    }
  };

  return (
    <div style={{ padding: "20px", display: "flex", gap: "20px" }}>

      {/* Posts Panel */}
      <div style={{
        width: "250px",
        background: "white",
        padding: "10px",
        borderRadius: "8px",
        boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
      }}>
        <h3>📌 Posts</h3>
        <div id="external-posts">
          {posts.map(post => (
            <div
              key={post._id}
              className="fc-post"
              data-id={post._id}
              data-title={post.title}
              style={{
                margin: "8px 0",
                padding: "8px",
                background: "#e5e7eb",
                borderRadius: "4px",
                cursor: "grab"
              }}
            >
              {post.title}
            </div>
          ))}
        </div>
      </div>

      {/* Calendar */}
      <div style={{ flex: 1 }}>
        <h2>🗓️ Drag & Drop Scheduler</h2>

        <FullCalendar
  plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
  initialView="dayGridMonth"
  headerToolbar={{
    left: "prev,next today",
    center: "title",
    right: "dayGridMonth,timeGridWeek,timeGridDay"
  }}
  editable
  droppable
  eventReceive={handleDrop}
/>

        {message && (
          <p style={{
            marginTop: "10px",
            color: message.includes("✅") ? "green" : "red",
            fontWeight: "bold"
          }}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
