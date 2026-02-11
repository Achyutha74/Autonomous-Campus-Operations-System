import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [role, setRole] = useState("");
  const [tasks, setTasks] = useState([]);

  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [priority, setPriority] = useState("Medium");

  // ✅ NEW: dashboard counts
  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    completed: 0,
  });

  const TOKEN = localStorage.getItem("token");

/* ================= FETCH COUNTS ================= */
const fetchCounts = async () => {
  if (!TOKEN) return;

  const res = await fetch("http://localhost:5000/api/tasks", {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
    },
  });

  const data = await res.json();

  const total = data.length;
  const pending = data.filter(t => t.status === "Pending").length;
  const completed = data.filter(t => t.status === "Completed").length;

  setCounts({ total, pending, completed });
};

  /* ================= FETCH TASKS ================= */
  useEffect(() => {
    if (!loggedIn || !TOKEN) return;

    fetch("http://localhost:5000/api/tasks", {
      headers: { Authorization: `Bearer ${TOKEN}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setTasks(data);

        // ✅ NEW: calculate counts
        const total = data.length;
        const pending = data.filter((t) => t.status === "Pending").length;
        const completed = data.filter((t) => t.status === "Completed").length;

        setCounts({ total, pending, completed });
      })
      .catch((err) => {
  console.error("Fetch error:", err);
});

  }, [loggedIn, TOKEN,tasks]);

  /* ================= LOGIN ================= */
  const login = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!data.user) {
        alert("Invalid email or password");
        return;
      }

      localStorage.setItem("token", data.token);
      setRole(data.user.role);
      setLoggedIn(true);
    } catch {
      alert("Backend not running");
    }
  };

  /* ================= LOGOUT ================= */
  const logout = () => {
    localStorage.clear();
    setLoggedIn(false);
    setRole("");
  };

  /* ================= CREATE TASK ================= */
  const createTask = async () => {
  const res = await fetch("http://localhost:5000/api/tasks", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${TOKEN}`,
    },
    body: JSON.stringify({
      title,
      department,
      priority,
      createdBy: email,
    }),
  });

  const newTask = await res.json(); // 👈 backend returns created task

  // ✅ add new task immediately to UI
  setTasks((prev) => [newTask, ...prev]);

  setTitle("");
  setDepartment("");
  setPriority("Medium");
};

  /* ================= COMPLETE TASK ================= */
  const completeTask = async (id) => {
  try {
    const res = await fetch(`http://localhost:5000/api/tasks/${id}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${TOKEN}` },
    });

    if (!res.ok) throw new Error("Failed to update task");

    // ✅ update UI without reload
    setTasks((prev) =>
      prev.map((task) =>
        task._id === id ? { ...task, status: "Completed" } : task
      )
    );
  } catch (err) {
    console.error(err);
    alert("Server not reachable. Start backend.");
  }
};

/* ================= DELETE TASK (ADMIN) ================= */
const deleteTask = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this task?"
  );
  if (!confirmDelete) return;

  await fetch(`http://localhost:5000/api/tasks/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
    },
  });

  // ✅ Remove from UI instantly
  setTasks((prev) => prev.filter((task) => task._id !== id));
};

  /* ================= LOGIN PAGE ================= */
  if (!loggedIn) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h1 className="login-title">Smart Campus Operations</h1>
          <p className="login-subtitle">
            Autonomous Campus Management System
          </p>

          <input
            type="email"
            placeholder="Email"
            className="login-input"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="login-input"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="login-button" onClick={login}>
            Login
          </button>

          <p className="login-footer">© React • Node • MongoDB</p>
        </div>
      </div>
    );
  }

  /* ================= DASHBOARD ================= */
  return (
    <div className="layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2>Campus Ops</h2>
        <p className="role-text">
          Logged in as <b>{role.toUpperCase()}</b>
        </p>
        <button onClick={logout}>Logout</button>
      </aside>

      {/* MAIN */}
      <main className="main">
        <h1>Smart Campus Dashboard</h1>

        {/* ✅ DASHBOARD COUNTS (ADMIN ONLY) */}
{role === "admin" && (
  <div className="dashboard-cards">
    <div className="card">
      <h3>Total Tasks</h3>
      <p>{counts.total}</p>
    </div>

    <div className="card pending">
      <h3>Pending</h3>
      <p>{counts.pending}</p>
    </div>

    <div className="card completed">
      <h3>Completed</h3>
      <p>{counts.completed}</p>
    </div>
  </div>
)}


        {/* CREATE REQUEST */}
        {role !== "staff" && (
          <div className="create-box">
            <h2>Raise Maintenance Request</h2>

            <input
              placeholder="Task Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <input
              placeholder="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <button onClick={createTask}>Submit</button>
          </div>
        )}

        {/* ================= TASK LIST ================= */}
<div className="task-list">
  {tasks
    .filter((task) => {
      if (role === "admin") return true;
      if (role === "staff") return true;
      return task.createdBy === email;
    })
    .map((task) => (
      <div key={task._id} className="task-card">
        <h4>{task.title || "No Title"}</h4>

        <p>Department: {task.department || "N/A"}</p>

        <p className={`priority ${task.priority?.toLowerCase()}`}>
          Priority: {task.priority}
        </p>

        <p>Status: {task.status}</p>

        {/* STAFF ACTION */}
        {role === "staff" && task.status === "Pending" && (
          <button onClick={() => completeTask(task._id)}>
            Mark Completed
          </button>
        )}

        {/* ADMIN ACTION */}
        {role === "admin" && (
          <button
            className="delete-btn"
            onClick={() => deleteTask(task._id)}
          >
            Delete Task
          </button>
        )}
      </div>
    ))}
</div>



        <footer>
          Autonomous Campus Management • React • Node • MongoDB
        </footer>
      </main>
    </div>
  );
}

export default App;
