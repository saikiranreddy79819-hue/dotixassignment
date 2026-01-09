
import { useEffect, useState } from "react";

export default function App() {
  const [jobs, setJobs] = useState([]);

  const loadJobs = async () => {
    const res = await fetch("http://localhost:5000/jobs");
    setJobs(await res.json());
  };

  useEffect(() => { loadJobs(); }, []);

  const runJob = async (id) => {
    await fetch(`http://localhost:5000/run-job/${id}`, { method: "POST" });
    loadJobs();
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Job Dashboard</h1>
      <table border="1">
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>Status</th><th>Priority</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map(j => (
            <tr key={j.id}>
              <td>{j.id}</td>
              <td>{j.taskName}</td>
              <td>{j.status}</td>
              <td>{j.priority}</td>
              <td>
                <button onClick={() => runJob(j.id)}>Run</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
