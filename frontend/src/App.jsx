import React, { useState, useEffect } from 'react';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('attacheeEmail'));
  const [userEmail, setUserEmail] = useState(localStorage.getItem('attacheeEmail') || '' );
  const [fullName, setFullName] = useState(localStorage.getItem('attacheeFullname') || '');
  const [userRole, setUserRole] = useState(localStorage.getItem('attacheeRole') || 'attachee');
  const [category, setCategory] = useState('attachee');
  const [showRegister, setShowRegister] = useState(false);
  
  const [attendanceStatus, setAttendanceStatus] = useState('Not Clocked In');
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState({ text: '', isError: false });

  // Check clock-in status on component mount for logged-in users
  useEffect(() => {
    const checkClockInStatus = async () => {
      if (isLoggedIn && userEmail) {
        try {
          const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: userEmail }),
          });
          const data = await response.json();
          
          if (data.success) {
            setAttendanceStatus(data.user.attendanceStatus);
          }
        } catch (error) {
          console.error('Error checking clock-in status:', error);
        }
      }
    };
    
    checkClockInStatus();
  }, [isLoggedIn, userEmail]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!userEmail || !fullName) {
      setMessage({ text: 'Please fill in all profile fields.', isError: true });
      return;
    }
    
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      });
      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('attacheeEmail', userEmail);
        localStorage.setItem('attacheeName', fullName);
        localStorage.setItem('attacheeRole', data.user.role);
        setUserRole(data.user.role);
        setFullName(data.user.name);
        setIsLoggedIn(true);
        
        // Set clock status based on attendance status
        setAttendanceStatus(data.user.attendanceStatus);
        if (data.user.attendanceStatus === 'Clocked In') {
          setMessage({ text: `Welcome back, ${data.user.name}! You are currently clocked in.`, isError: false });
        } else if (data.user.attendanceStatus === 'Shift Completed') {
          setMessage({ text: `Welcome back, ${data.user.name}! Your shift for today is completed. See you tomorrow!`, isError: false });
        } else {
          setMessage({ text: `Welcome back, ${data.user.name}!`, isError: false });
        }
      } else {
        setMessage({ text: data.error || 'Login failed', isError: true });
      }
    } catch (error) {
      setMessage({ text: 'Error connecting to server.', isError: true });
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !userEmail || !category) {
      setMessage({ text: 'Please fill in all registration fields.', isError: true });
      return;
    }
    
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fullName, email: userEmail, role: category }),
      });
      const data = await response.json();
      if (data.success) {
        setMessage({ text: 'Registration successful! You can now log in.', isError: false });
        setShowRegister(false);
        // Clear form
        setFullName('');
        setUserEmail('');
        setCategory('attachee');
      } else {
        setMessage({ text: data.error || 'Registration failed', isError: true });
      }
    } catch (error) {
      setMessage({ text: 'Error connecting to server.', isError: true });
    }
  };

  const handleClockIn = async () => {
    try {
      setMessage({ text: 'Verifying network presence...', isError: false });
      const response = await fetch(`${API_URL}/api/attendance/clock-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      });
      const data = await response.json();
      if (data.success) {
        setAttendanceStatus('Clocked In');
        setMessage({ text: data.message, isError: false });
        const newLog = {
          date: new Date().toISOString().split('T')[0],
          timeIn: new Date().toLocaleTimeString(),
          timeOut: 'Active',
          status: 'Verified (Hub Wi-Fi)'
        };
        setLogs([newLog, ...logs]);
      } else {
        setMessage({ text: data.message, isError: true });
      }
    } catch (error) {
      setMessage({ text: 'Cannot connect to backend server. Ensure backend is running.', isError: true });
    }
  };

  const handleClockOut = async () => {
    try {
      const response = await fetch(`${API_URL}/api/attendance/clock-out`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      });
      const data = await response.json();
      if (data.success) {
        setAttendanceStatus('Clocked Out');
        setMessage({ text: data.message, isError: false });
        if (logs.length > 0) {
          const updatedLogs = [...logs];
          updatedLogs[0].timeOut = new Date().toLocaleTimeString();
          setLogs(updatedLogs);
        }
      } else {
        setMessage({ text: data.message, isError: true });
      }
    } catch (error) {
      setMessage({ text: 'Error contacting backend server.', isError: true });
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950">
        <div className="absolute inset-0" style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: '0.15'
        }}></div>
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-indigo-950/80 to-purple-950/80 backdrop-blur-xl"></div>
        <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl shadow-2xl w-full max-w-md relative z-10 border border-white/20 shadow-emerald-500/10">
          <h2 className="text-3xl font-bold text-center text-slate-100 mb-2">AATS Access Portal</h2>
          <p className="text-sm text-center text-slate-300 mb-6">
            {showRegister ? 'Create a new account' : 'Enter pre-registered credentials to sign in'}
          </p>
          {message.text && (
            <div className={`p-4 rounded-xl text-sm mb-4 font-medium ${message.isError ? 'bg-red-500/20 text-red-200 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'}`}>
              {message.text}
            </div>
          )}
          <form onSubmit={showRegister ? handleRegisterSubmit : handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-1">Full Name</label>
              <input type="text" className="w-full border-2 border-white/20 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all bg-white/10 text-slate-100 placeholder-slate-400" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g., Jane Doe" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-1">Email Address</label>
              <input type="email" className="w-full border-2 border-white/20 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all bg-white/10 text-slate-100 placeholder-slate-400" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} placeholder="name@domain.com" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-1">Account Category</label>
              <select className="w-full border-2 border-white/20 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all bg-white/10 text-slate-100" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="attachee" className="bg-slate-900">Attachee</option>
                <option value="volunteer" className="bg-slate-900">Volunteer</option>
              </select>
            </div>
            <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold p-3 rounded-xl transition-all transform hover:-translate-y-0.5 shadow-lg shadow-emerald-500/20">
              {showRegister ? 'Register' : 'Access Dashboard'}
            </button>
          </form>
          <div className="mt-4 text-center">
            <button 
              onClick={() => {
                setShowRegister(!showRegister);
                setMessage({ text: '', isError: false });
              }}
              className="text-sm text-emerald-400 hover:text-emerald-300 font-medium hover:underline transition-colors"
            >
              {showRegister ? 'Already have an account? Sign in' : 'New user? Register here'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-100 relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950">
      <div className="absolute inset-0" style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        opacity: '0.15'
      }}></div>
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-indigo-950/80 to-purple-950/80 backdrop-blur-xl"></div>
      <div className="relative z-10">
        <header className="bg-white/10 backdrop-blur-xl border-b border-white/10 p-4 flex justify-between items-center shadow-2xl shadow-emerald-500/5">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Attendance Dashboard</h1>
            <p className="text-xs text-slate-300">Logged in: <span className="font-semibold text-emerald-400">{userEmail}</span></p>
          </div>
          <button onClick={() => setIsLoggedIn(false)} className="text-sm font-medium text-rose-400 hover:bg-rose-500/20 p-2 rounded-lg transition-colors">
            Log Out
          </button>
        </header>
        <main className="max-w-4xl mx-auto p-6 space-y-6">
          <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/10 shadow-2xl shadow-emerald-500/10 flex flex-col md:flex-row justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">{fullName}</h2>
              <p className="text-sm text-slate-300 capitalize">Role Type: {userRole}</p>
              <button 
    onClick={() => {
      localStorage.clear();
      window.location.reload();
    }}
    className="mt-2 text-xs text-rose-400 hover:underline"
  >
    Log Out / Switch Account
  </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-300 font-medium">Status Today:</span>
              <span className={`px-4 py-2 rounded-full text-xs font-semibold ${
                attendanceStatus === 'Clocked In' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-lg shadow-emerald-500/20' :
                attendanceStatus === 'Shift Completed' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-lg shadow-purple-500/20' : 'bg-slate-500/20 text-slate-300 border border-slate-500/30'
              }`}>
                {attendanceStatus}
              </span>
            </div>
          </div>
          {message.text && (
            <div className={`p-4 rounded-xl text-sm border font-medium ${message.isError ? 'bg-red-500/20 text-red-200 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'}`}>
              {message.text}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button onClick={handleClockIn} disabled={attendanceStatus !== 'Not Clocked In'} className="p-6 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 border border-emerald-500/30 rounded-2xl shadow-2xl shadow-emerald-500/20 disabled:opacity-50 disabled:pointer-events-none group transition-all text-left transform hover:-translate-y-0.5">
              <h3 className="font-bold text-lg text-white group-hover:text-emerald-100 transition-colors">🚀 Secure Clock-In</h3>
              <p className="text-xs text-emerald-100 mt-1">Verifies current Hub network routing and checks arrival time.</p>
            </button>
            <button onClick={handleClockOut} disabled={attendanceStatus !== 'Clocked In'} className="p-6 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 border border-rose-500/30 rounded-2xl shadow-2xl shadow-rose-500/20 disabled:opacity-50 disabled:pointer-events-none group transition-all text-left transform hover:-translate-y-0.5">
              <h3 className="font-bold text-lg text-white group-hover:text-rose-100 transition-colors">🏁 Secure Clock-Out</h3>
              <p className="text-xs text-rose-100 mt-1">Updates daily record entry row with an immediate departure log stamp.</p>
            </button>
          </div>
          {attendanceStatus === 'Shift Completed' && (
            <div className="text-center py-4">
              <p className="text-slate-300 text-sm">✅ Your shift for today is complete. See you tomorrow!</p>
            </div>
          )}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl shadow-emerald-500/10 overflow-hidden">
            <div className="p-4 border-b border-white/10 bg-white/5">
              <h3 className="font-bold text-slate-100">Personal Attendance Logs</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-white/5 text-slate-300 font-medium uppercase text-xs border-b border-white/10">
                    <th className="p-3">Log Date</th>
                    <th className="p-3">Time In</th>
                    <th className="p-3">Time Out</th>
                    <th className="p-3">Verification Route</th>
                  </tr>
                </thead>
                {/* Admin Dashboard Navigation Trigger */}
                {userRole === 'admin' && (
                  <div className="flex justify-end mb-4 px-4">
                    <button 
                      onClick={() => window.location.href = '/admin/dashboard.html'}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-indigo-500/20 transition-colors cursor-pointer"
                    >
                      Open Admin Dashboard &rarr;
                    </button>
                  </div>
                )}
                <tbody className="divide-y divide-white/10">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-8 text-center text-slate-400 font-medium">
                        No automated system activity logged for this session yet.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log, index) => (
                      <tr key={index} className="hover:bg-white/5 transition-colors">
                        <td className="p-3 font-medium text-slate-100">{log.date}</td>
                        <td className="p-3 text-emerald-400 font-medium">{log.timeIn}</td>
                        <td className="p-3 text-rose-400 font-medium">{log.timeOut}</td>
                        <td className="p-3"><span className="bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded text-xs font-semibold border border-indigo-500/30 shadow-lg shadow-indigo-500/10">{log.status}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}