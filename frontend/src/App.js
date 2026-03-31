import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Lock, User, PlusCircle, CheckCircle, AlertCircle, LogOut } from 'lucide-react';

// ─── Main App ───────────────────────────────────────────────────────────────
export default function RozgarPortal() {
  const [view, setView] = useState('login');
  const [experience, setExperience] = useState([]);
  const [status, setStatus] = useState({ message: '', isError: false });

  // Task 7: useEffect (READ) — fetch experience when dashboard loads
  useEffect(() => {
    if (view === 'dashboard') {
      fetch('http://localhost:5000/api/getExp')
        .then(res => res.json())
        .then(data => setExperience(Array.isArray(data) ? data : [])) // ✅ Guard: only store arrays
        .catch(err => console.error('Fetch error:', err));
    }
  }, [view]);

  // Task 8: handleSave (CREATE) — sends form data to backend
  const handleSave = async (formData) => {
    try {
      const res = await fetch('http://localhost:5000/api/addExp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData), // ✅ Send actual form data
      });

      if (res.ok) {
        setStatus({ message: 'Experience Added!', isError: false });
        // ✅ Refresh the list after adding
        const updated = await fetch('http://localhost:5000/api/getExp').then(r => r.json());
        setExperience(Array.isArray(updated) ? updated : []); // ✅ Guard: only store arrays
      } else {
        const err = await res.json();
        setStatus({ message: err.error || 'Failed to add experience.', isError: true }); // ✅ Show error
      }
    } catch (err) {
      setStatus({ message: 'Server unreachable. Is the backend running?', isError: true }); // ✅ Network error
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white font-sans overflow-hidden">
      <AnimatePresence mode="wait">
        {view === 'login' ? (
          <Login key="login" onLogin={() => setView('dashboard')} />
        ) : (
          <Dashboard
            key="dash"
            data={experience}
            onSave={handleSave}
            onLogout={() => setView('login')} // ✅ Logout handler
            status={status}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Task 3: Login Component ─────────────────────────────────────────────────
function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // Basic empty check
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // ✅ Call the backend — verify credentials against the database
      const res = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        onLogin(); // ✅ Only enter dashboard if DB confirms valid user
      } else {
        setError(data.error || 'Login failed.'); // ✅ Show exact DB error
      }
    } catch (err) {
      setError(' Is the backend or database is running or attached correctly running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, y: -50 }}
      className="flex flex-col items-center justify-center h-screen"
    >
      <div className="bg-[#1c1c1f] p-8 rounded-3xl border border-white/10 shadow-2xl w-96">
        <h2 className="text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
          Rozgar Login
        </h2>
        <div className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-3 text-gray-500" size={20} />
            <input
              className="w-full bg-black/50 border border-white/10 p-3 pl-10 rounded-xl outline-none focus:border-blue-500 transition-all text-white"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-500" size={20} />
            <input
              type="password"
              className="w-full bg-black/50 border border-white/10 p-3 pl-10 rounded-xl outline-none focus:border-blue-500 transition-all text-white"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()} // ✅ Enter key support
            />
          </div>

          {/* ✅ Error message from server */}
          {error && (
            <p className="text-red-400 text-sm flex items-center gap-2">
              <AlertCircle size={14} /> {error}
            </p>
          )}

          <motion.button
            whileHover={{ scale: loading ? 1 : 1.05 }}
            whileTap={{ scale: loading ? 1 : 0.95 }}
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-400 rounded-xl font-bold shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Verifying...' : 'Enter Portal'}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Task 4: Dashboard with Add Experience Form ──────────────────────────────
function Dashboard({ data, onSave, onLogout, status }) {
  // ✅ Form state for collecting JobTitle, CompanyName & Years
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [yearsWorked, setYearsWorked] = useState(''); // ✅ Added years state
  const [isCurrentJob, setIsCurrentJob] = useState(false); // ✅ Added current job state
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = () => {
    if (!jobTitle || !companyName || !yearsWorked) return;
    onSave({ 
      JobTitle: jobTitle, 
      CompanyName: companyName, 
      YearsWorked: parseInt(yearsWorked),
      IsCurrentJob: isCurrentJob // ✅ Passing the bit flag
    });
    setJobTitle('');
    setCompanyName('');
    setYearsWorked('');
    setIsCurrentJob(false);
    setShowForm(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto pt-20 p-6">
      <div className="flex justify-between items-center mb-10">
        <div className="flex flex-col">
          <h1 className="text-4xl font-black tracking-tighter">DASHBOARD_</h1>
          <p className="text-gray-500 text-sm mt-1 uppercase tracking-widest font-bold">Rozgar Portal v1.0</p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }} 
            onClick={onLogout}
            className="flex items-center gap-2 bg-white/5 hover:bg-red-500/10 hover:text-red-400 border border-white/10 px-6 py-2 rounded-full font-bold transition-all text-gray-400"
          >
            <LogOut size={18} /> Sign Out
          </motion.button>
          <motion.button
            whileHover={{ rotate: 5, scale: 1.05 }} 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-emerald-500 text-black px-6 py-2 rounded-full font-bold shadow-lg shadow-emerald-500/20"
          >
            <PlusCircle size={20} /> Add Experience
          </motion.button>
        </div>
      </div>

      {/* ✅ Add Experience Form — shown when button clicked */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-[#1c1c1f] rounded-2xl border border-white/10 p-6 mb-8 space-y-4"
          >
            <h3 className="text-lg font-semibold text-gray-300">New Experience</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                className="w-full bg-black/50 border border-white/10 p-3 rounded-xl outline-none focus:border-blue-500 transition-all text-white"
                placeholder="Job Title"
                value={jobTitle}
                onChange={e => setJobTitle(e.target.value)}
              />
              <input
                className="w-full bg-black/50 border border-white/10 p-3 rounded-xl outline-none focus:border-emerald-500 transition-all text-white"
                placeholder="Company Name"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
              />
            </div>
            <input
              type="number"
              className="w-full bg-black/50 border border-white/10 p-3 rounded-xl outline-none focus:border-blue-400 transition-all text-white"
              placeholder="Years Worked"
              value={yearsWorked}
              onChange={e => setYearsWorked(e.target.value)} // ✅ New input for years
            />
            <div className="flex items-center gap-3 p-3 bg-black/30 rounded-xl border border-white/5 cursor-pointer" onClick={() => setIsCurrentJob(!isCurrentJob)}>
              <input
                type="checkbox"
                className="w-5 h-5 rounded border-white/10 bg-black/50 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                checked={isCurrentJob}
                onChange={e => setIsCurrentJob(e.target.checked)}
              />
              <span className="text-sm font-medium text-gray-400">Is this your current job?</span>
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={handleSubmit}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-xl font-bold text-black"
            >
              Save Experience
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ Status message — shows success or error with correct colour */}
      {status.message && (
        <p className={`mb-4 flex items-center gap-2 ${status.isError ? 'text-red-400' : 'text-emerald-400'}`}>
          {status.isError ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
          {status.message}
        </p>
      )}

      {/* ✅ Experience Table */}
      <div className="bg-[#1c1c1f] rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
        <table className="w-full text-left">
          <thead className="bg-white/5 text-gray-400 uppercase text-xs tracking-widest">
            <tr>
              <th className="p-5">Position</th>
              <th className="p-5">Company</th>
              <th className="p-5 text-center">Years</th>
              <th className="p-5 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {!Array.isArray(data) || data.length === 0 ? ( // ✅ Guard: handle non-array data
              <tr>
                <td colSpan={4} className="p-5 text-center text-gray-500">No experience records found.</td>
              </tr>
            ) : (
              data.map((job) => ( // ✅ Removed index key — use DB id
                <motion.tr
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  key={job.ExpID ?? job.JobTitle + Math.random()} // Use ExpID if available
                  className="border-t border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="p-5 font-medium flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400"><Briefcase size={18} /></div>
                    {job.JobTitle}
                  </td>
                  <td className="p-5 text-gray-400">{job.CompanyName}</td>
                  <td className="p-5 text-center text-emerald-400 font-bold">{job.YearsWorked}</td>
                  <td className="p-5 text-right">
                    {job.IsCurrentJob ? (
                      <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-tighter">Current</span>
                    ) : (
                      <span className="px-3 py-1 bg-gray-500/10 text-gray-500 rounded-full text-[10px] font-black uppercase tracking-tighter">Past</span>
                    )}
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}