import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTasks, addTask, removeTask, editTask } from "./slices/taskSlice";
export default function TasksSection({ projectId, members }) {
  const dispatch = useDispatch();
  const { tasks } = useSelector(state => state.tasks);
  const [form, setForm] = useState({
    title: "",
    deadline: "",
    assignedTo: ""
  });
  useEffect(() => {
    dispatch(fetchTasks(projectId));
  }, [projectId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(addTask({ ...form, projectId }));
    setForm({ title: "", deadline: "", assignedTo: "" });
  };
  return (
    <div>
      <h3>Tasks</h3>

      {/* Add Task */}
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Task title"
          value={form.title}
          onChange={e => setForm({ ...form, title: e.target.value })}
          required
        />
        <input
          type="date"
          value={form.deadline}
          onChange={e => setForm({ ...form, deadline: e.target.value })}
        />
        <select
          value={form.assignedTo}
          onChange={e => setForm({ ...form, assignedTo: e.target.value })}
          required
        >
          <option value="">Assign Member</option>
          {members.map(m => (
            <option key={m._id} value={m._id}>{m.username}</option>
          ))}
        </select>
        <button>Add Task</button>
      </form>
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Assigned</th>
            <th>Status</th>
            <th>Deadline</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map(t => (
            <tr key={t._id}>
              <td>{t.title}</td>
              <td>{t.assignedTo?.username}</td>
              <td>
                <select
                  value={t.status}
                  onChange={e =>
                    dispatch(editTask({
                      id: t._id,
                      data: { status: e.target.value }
                    }))
                  }
                >
                  <option value="todo">Todo</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </td>
              <td>{new Date(t.deadline).toLocaleDateString()}</td>
              <td>
                <button onClick={() => dispatch(removeTask(t._id))}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}