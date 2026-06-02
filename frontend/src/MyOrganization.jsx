import { useEffect, useState } from 'react';
import {
  getMyOrganization,
  addMember,
  updateMember,
  deleteMember
} from '../api/organizationApi';

export default function MyOrganization() {
  const [org, setOrg] = useState(null);
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: ''
  });

  const fetchOrg = async () => {
    const res = await getMyOrganization();
    setOrg(res.data);
  };

  useEffect(() => {
    fetchOrg();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await addMember(form);
    setForm({ username: '', email: '', password: '' });
    fetchOrg();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this member?')) {
      await deleteMember(id);
      fetchOrg();
    }
  };

  const handleEdit = async (member) => {
    const username = window.prompt('New username', member.username);
    if (username === null) return;
    const email = window.prompt('New email', member.email);
    if (email === null) return;
    await updateMember(member._id, { username, email });
    fetchOrg();
  };

  const styles = {
    page: {
      minHeight: '100vh',
      width: '100%',
      background:
        'radial-gradient(circle at top, rgba(30, 64, 175, 0.18), transparent 55%), linear-gradient(135deg, #0f172a, #111827)',
      color: '#e5e7eb',
      padding: '32px 20px',
      boxSizing: 'border-box',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif'
    },
    container: {
      maxWidth: '900px',
      margin: '0 auto'
    },
    card: {
      background: 'rgba(15, 23, 42, 0.75)',
      border: '1px solid rgba(148, 163, 184, 0.25)',
      borderRadius: '16px',
      padding: '20px',
      boxShadow: '0 20px 50px rgba(2, 6, 23, 0.35)',
      marginBottom: '18px'
    },
    title: {
      fontSize: '26px',
      fontWeight: 700,
      margin: 0
    },
    subtitle: {
      margin: '6px 0 0',
      color: '#94a3b8'
    },
    list: {
      listStyle: 'none',
      padding: 0,
      margin: '12px 0 0'
    },
    row: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      padding: '10px 12px',
      borderRadius: '10px',
      border: '1px solid rgba(148, 163, 184, 0.18)',
      marginBottom: '10px',
      background: 'rgba(15, 23, 42, 0.6)'
    },
    memberText: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px'
    },
    name: {
      fontWeight: 600
    },
    email: {
      color: '#94a3b8',
      fontSize: '14px'
    },
    actions: {
      display: 'flex',
      gap: '8px'
    },
    button: {
      background: 'linear-gradient(135deg, #38bdf8, #2563eb)',
      border: 'none',
      color: '#0f172a',
      fontWeight: 700,
      borderRadius: '10px',
      padding: '8px 12px',
      cursor: 'pointer'
    },
    danger: {
      background: 'linear-gradient(135deg, #f97316, #ef4444)',
      color: '#0f172a'
    },
    formRow: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '12px',
      marginTop: '12px'
    },
    input: {
      background: 'rgba(15, 23, 42, 0.7)',
      border: '1px solid rgba(148, 163, 184, 0.35)',
      borderRadius: '10px',
      padding: '10px 12px',
      color: '#e5e7eb',
      outline: 'none'
    }
  };

  if (!org) return <p style={{ color: '#e5e7eb' }}>Loading...</p>;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={styles.title}>My Organization</h2>
          <p style={styles.subtitle}>{org.name}</p>
        </div>

        <div style={styles.card}>
          <h3 style={{ margin: 0 }}>Members</h3>
          <ul style={styles.list}>
            {org.members.map((m) => (
              <li key={m._id} style={styles.row}>
                <div style={styles.memberText}>
                  <span style={styles.name}>{m.username}</span>
                  <span style={styles.email}>{m.email}</span>
                </div>
                <div style={styles.actions}>
                  <button
                    type="button"
                    style={styles.button}
                    onClick={() => handleEdit(m)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    style={{ ...styles.button, ...styles.danger }}
                    onClick={() => handleDelete(m._id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div style={styles.card}>
          <h3 style={{ margin: 0 }}>Add Member</h3>
          <form onSubmit={handleAdd} style={styles.formRow}>
            <input
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              style={styles.input}
            />
            <input
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              style={styles.input}
            />
            <input
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              style={styles.input}
            />
            <button type="submit" style={styles.button}>
              Add Member
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
