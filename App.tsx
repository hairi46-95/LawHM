import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CalendarDays, 
  Clock, 
  LogOut, 
  Briefcase, 
  CheckCircle2, 
  XCircle, 
  History,
  FileText,
  Menu,
  UserPlus,
  Download,
  ShieldAlert,
  Filter,
  X,
  Search,
  AlertTriangle,
  Pencil,
  Trash2,
  Plus,
  Bell,
  Check,
  Database,
  Upload,
  FileJson,
  Save,
  Globe,
  Smartphone,
  Laptop,
  Share2,
  Cloud,
  CloudLightning,
  RefreshCw,
  Key,
  PieChart as PieChartIcon,
  Table,
  MapPin,
  Loader2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

import { 
  Employee, 
  Role, 
  AttendanceRecord, 
  AttendanceStatus, 
  LeaveRequest, 
  LeaveStatus,
  Notification,
  DashboardStats
} from './types';
import { 
  ADMIN_PIN, 
  formatCurrency, 
  formatDate, 
  formatTime,
  getCurrentDateISO
} from './constants';
import * as DB from './services/db';
import { Card, Button, Badge, Logo } from './components/ui';

// --- Utils ---

const downloadCSV = (data: any[], filename: string) => {
  if (data.length === 0) {
    alert("Tiada data untuk diekspot.");
    return;
  }
  
  const headers = Object.keys(data[0]);
  const rows = data.map(row => 
    headers.map(header => {
      const val = row[header] ?? '';
      const stringVal = String(val);
      if (stringVal.includes(',') || stringVal.includes('"') || stringVal.includes('\n')) {
        return `"${stringVal.replace(/"/g, '""')}"`;
      }
      return stringVal;
    }).join(',')
  );
  
  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// --- View Components ---

const NotificationBell: React.FC<{ recipientId: string }> = ({ recipientId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = () => {
    const notes = DB.getNotifications(recipientId);
    setNotifications(notes);
    setUnreadCount(notes.filter(n => !n.isRead).length);
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5000); // Poll every 5s
    
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      clearInterval(interval);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [recipientId]);

  const handleMarkRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    DB.markNotificationRead(id);
    fetchNotifications();
  };

  const handleClearAll = () => {
    DB.clearAllNotifications(recipientId);
    fetchNotifications();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="relative p-2 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-full transition-colors"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 rounded-full border border-slate-900 animate-pulse"></span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-amber-500/20 rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
          <div className="p-3 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide">Notifikasi</h4>
            {notifications.length > 0 && (
              <button onClick={handleClearAll} className="text-xs text-amber-500 hover:text-amber-400">
                Padam Semua
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-sm">Tiada notifikasi baru.</div>
            ) : (
              notifications.map(note => (
                <div 
                  key={note.id} 
                  className={`p-3 border-b border-slate-800 hover:bg-slate-800/50 transition-colors flex gap-3 ${note.isRead ? 'opacity-60' : 'bg-slate-800/20'}`}
                  onClick={() => !note.isRead && DB.markNotificationRead(note.id)}
                >
                  <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${note.type === 'success' ? 'bg-emerald-500' : note.type === 'alert' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-200 leading-snug">{note.message}</p>
                    <p className="text-xs text-slate-500 mt-1">{new Date(note.date).toLocaleDateString('ms-MY')} {new Date(note.date).toLocaleTimeString('ms-MY', {hour: '2-digit', minute:'2-digit'})}</p>
                  </div>
                  {!note.isRead && (
                    <button onClick={(e) => handleMarkRead(note.id, e)} className="text-slate-500 hover:text-amber-500 p-1">
                      <Check size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const LoginScreen: React.FC<{ onLogin: (role: Role, employeeId?: string) => void }> = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState<'worker' | 'admin'>('worker');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setEmployees(DB.getEmployees());
  }, []);

  const workers = employees.filter(e => e.role === Role.WORKER);
  const admins = employees.filter(e => e.role === Role.ADMIN);

  const handleAdminPinLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      onLogin(Role.ADMIN, 'ADMIN');
    } else {
      setError('PIN Salah. Sila cuba lagi.');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
      <Card className="w-full max-w-md p-8 border-t-4 border-t-amber-500 shadow-2xl shadow-black">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <Logo className="h-20 w-auto" />
          </div>
          <h1 className="text-2xl font-bold text-amber-50 tracking-tight">SISTEM KEHADIRAN</h1>
          <p className="text-slate-400 mt-2 text-sm">Log masuk untuk memulakan sesi</p>
        </div>

        <div className="flex mb-6 bg-slate-900 p-1 rounded-lg border border-slate-700">
          <button
            onClick={() => { setActiveTab('worker'); setError(''); }}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'worker' ? 'bg-slate-700 shadow text-amber-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Pekerja
          </button>
          <button
            onClick={() => { setActiveTab('admin'); setError(''); }}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'admin' ? 'bg-slate-700 shadow text-amber-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Admin
          </button>
        </div>

        {activeTab === 'worker' ? (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Pilih Nama Anda</p>
            {workers.length > 0 ? workers.map(emp => (
              <button
                key={emp.id}
                onClick={() => onLogin(Role.WORKER, emp.id)}
                className="w-full text-left px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg hover:border-amber-500/50 hover:bg-slate-800 transition-all flex items-center justify-between group"
              >
                <span className="font-medium text-slate-300 group-hover:text-amber-400">{emp.name}</span>
                <Users size={18} className="text-slate-600 group-hover:text-amber-500" />
              </button>
            )) : (
              <p className="text-slate-500 italic text-center py-4 border border-dashed border-slate-800 rounded-lg">Tiada pekerja didaftarkan.</p>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {admins.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pilih Admin</p>
                {admins.map(emp => (
                  <button
                    key={emp.id}
                    onClick={() => onLogin(Role.ADMIN, emp.id)}
                    className="w-full text-left px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg hover:border-amber-500/50 hover:bg-slate-800 transition-all flex items-center justify-between group"
                  >
                    <span className="font-medium text-slate-300 group-hover:text-amber-400">{emp.name}</span>
                    <ShieldAlert size={18} className="text-amber-600 group-hover:text-amber-500" />
                  </button>
                ))}
                
                <div className="relative pt-4 pb-2">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-slate-800"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-slate-900 px-2 text-xs text-slate-500 uppercase tracking-wider">Atau guna PIN</span>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleAdminPinLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">PIN Master</label>
                <div className="relative">
                  <input
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-lg focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none text-white placeholder-slate-600 transition-colors"
                    placeholder="******"
                    maxLength={6}
                  />
                </div>
              </div>
              {error && <p className="text-red-400 text-sm bg-red-950/30 p-2 rounded border border-red-900/50">{error}</p>}
              <Button type="submit" className="w-full py-3">Log Masuk</Button>
            </form>
          </div>
        )}
      </Card>
    </div>
  );
};

const WorkerDashboard: React.FC<{ employeeId: string, onLogout: () => void }> = ({ employeeId, onLogout }) => {
  const [employee, setEmployee] = useState<Employee | undefined>(undefined);
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | undefined>(undefined);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [salary, setSalary] = useState(0);
  const [view, setView] = useState<'dashboard' | 'leave'>('dashboard');
  const [isClockingIn, setIsClockingIn] = useState(false);

  // Leave Form State
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveReason, setLeaveReason] = useState('');

  const refreshData = () => {
    const emp = DB.getEmployeeById(employeeId);
    setEmployee(emp);
    setTodayRecord(DB.getTodayAttendance(employeeId));
    setHistory(DB.getAttendanceByEmployee(employeeId));
    setSalary(DB.calculateSalary(employeeId));
  };

  useEffect(() => {
    refreshData();
  }, [employeeId]);

  const handleClockIn = () => {
    setIsClockingIn(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setIsClockingIn(false);
          DB.clockIn(employeeId, { lat: position.coords.latitude, lng: position.coords.longitude });
          refreshData();
        },
        (error) => {
          setIsClockingIn(false);
          console.error("Location error", error);
          alert("Gagal mendapatkan lokasi. Kehadiran akan direkodkan tanpa lokasi.");
          DB.clockIn(employeeId);
          refreshData();
        }
      );
    } else {
      setIsClockingIn(false);
      DB.clockIn(employeeId);
      refreshData();
    }
  };

  const handleClockOut = () => {
    DB.clockOut(employeeId);
    refreshData();
  };

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (leaveStart && leaveEnd && leaveReason) {
      DB.applyLeave(employeeId, leaveStart, leaveEnd, leaveReason);
      alert('Permohonan cuti berjaya dihantar!');
      setLeaveStart('');
      setLeaveEnd('');
      setLeaveReason('');
      setView('dashboard');
    }
  };

  const shareStatus = async () => {
    if (!todayRecord || !employee) return;
    
    const text = `Laporan Kehadiran:
Nama: ${employee.name}
Tarikh: ${formatDate(todayRecord.date)}
Masuk: ${formatTime(todayRecord.checkInTime)}
Status: ${todayRecord.status}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Laporan Kehadiran',
          text: text,
        });
      } catch (err) {
        console.log('Share canceled');
      }
    } else {
      alert(text);
    }
  };

  if (!employee) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-amber-500">Loading...</div>;

  const canClockIn = !todayRecord;
  const canClockOut = todayRecord && !todayRecord.checkOutTime;

  return (
    <div className="min-h-screen bg-slate-950 pb-20 text-slate-200">
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-10 shadow-md shadow-black/20">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Logo className="h-10 w-auto" />
            <div>
              <h2 className="text-lg font-bold text-amber-50 tracking-tight">Selamat Datang, <span className="text-amber-500">{employee.name}</span></h2>
              <p className="text-xs text-slate-500 uppercase tracking-wide">{formatDate(getCurrentDateISO())}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell recipientId={employeeId} />
            <Button variant="outline" onClick={onLogout} className="!p-2 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 hover:border-slate-600">
              <LogOut size={18} />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <div className="flex gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
          <button 
            onClick={() => setView('dashboard')} 
            className={`flex-1 py-2.5 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all ${view === 'dashboard' ? 'bg-slate-800 text-amber-400 shadow-sm border border-slate-700/50' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Clock size={16} /> Kehadiran
          </button>
          <button 
            onClick={() => setView('leave')} 
            className={`flex-1 py-2.5 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all ${view === 'leave' ? 'bg-slate-800 text-amber-400 shadow-sm border border-slate-700/50' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Briefcase size={16} /> Cuti
          </button>
        </div>

        {view === 'dashboard' ? (
          <>
            <Card className="p-8 text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800/50 via-slate-900 to-slate-900 opacity-50 pointer-events-none"></div>
              <div className="relative z-10">
                <div className="mb-8">
                  <div className="text-6xl md:text-7xl font-mono font-bold text-amber-400 mb-2 tracking-widest drop-shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                    {new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="text-slate-500 text-sm uppercase tracking-widest">Waktu Semasa</div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <Button 
                    onClick={handleClockIn} 
                    disabled={!canClockIn || isClockingIn}
                    className={`py-6 text-lg ${canClockIn ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(5,150,105,0.3)]' : 'bg-slate-800 text-slate-600 shadow-none border border-slate-700'}`}
                  >
                    {isClockingIn ? <Loader2 className="animate-spin mr-2" /> : <CheckCircle2 className="mr-2" />} 
                    {isClockingIn ? 'Mengesan...' : 'Masuk'}
                  </Button>
                  <Button 
                    onClick={handleClockOut} 
                    disabled={!canClockOut}
                    className={`py-6 text-lg ${canClockOut ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-[0_0_20px_rgba(217,119,6,0.3)]' : 'bg-slate-800 text-slate-600 shadow-none border border-slate-700'}`}
                  >
                    <LogOut className="mr-2" /> Tamat
                  </Button>
                </div>
                
                {todayRecord && (
                  <div className="flex flex-col gap-2">
                    <div className="bg-slate-800/50 border border-slate-700 text-slate-300 p-4 rounded-lg text-sm inline-block">
                      <span className="text-slate-400">Status:</span> <strong className="text-amber-400">{todayRecord.status}</strong> 
                      {todayRecord.checkInTime && <span className="mx-2 text-slate-600">|</span>} 
                      {todayRecord.checkInTime && <span>In: <span className="text-white font-mono">{formatTime(todayRecord.checkInTime)}</span></span>}
                      {todayRecord.checkOutTime && <span className="mx-2 text-slate-600">|</span>}
                      {todayRecord.checkOutTime && <span>Out: <span className="text-white font-mono">{formatTime(todayRecord.checkOutTime)}</span></span>}
                    </div>
                    
                    <button onClick={shareStatus} className="text-xs text-amber-500 hover:text-amber-400 flex items-center justify-center gap-1 py-2">
                      <Share2 size={12} /> Kongsi Kehadiran (WhatsApp)
                    </button>
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-6 flex justify-between items-center bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 border-none shadow-[0_4px_20px_rgba(245,158,11,0.2)]">
              <div>
                <h3 className="text-amber-950 font-bold text-sm uppercase tracking-wide opacity-80">Anggaran Gaji Bulan Ini</h3>
                <div className="text-3xl font-bold mt-1 text-slate-950">{formatCurrency(salary)}</div>
              </div>
              <div className="h-12 w-12 bg-black/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Users size={24} className="text-slate-900" />
              </div>
            </Card>

            <div>
              <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                <History size={20} className="text-amber-500" /> Rekod Kehadiran
              </h3>
              <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-800 overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-950/50 border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3 font-medium text-slate-400">Tarikh</th>
                      <th className="px-4 py-3 font-medium text-slate-400">Masuk</th>
                      <th className="px-4 py-3 font-medium text-slate-400">Keluar</th>
                      <th className="px-4 py-3 font-medium text-slate-400 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {history.map(rec => (
                      <tr key={rec.id} className="hover:bg-slate-800/50">
                        <td className="px-4 py-3 text-slate-300">{formatDate(rec.date)}</td>
                        <td className="px-4 py-3 text-slate-400 font-mono">{formatTime(rec.checkInTime)}</td>
                        <td className="px-4 py-3 text-slate-400 font-mono">{formatTime(rec.checkOutTime)}</td>
                        <td className="px-4 py-3 text-right"><Badge status={rec.status} /></td>
                      </tr>
                    ))}
                    {history.length === 0 && (
                      <tr><td colSpan={4} className="p-6 text-center text-slate-500 italic">Tiada rekod kehadiran.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <Card className="p-6">
            <h3 className="text-lg font-bold text-slate-200 mb-6 border-b border-slate-800 pb-2">Permohonan Cuti</h3>
            <form onSubmit={handleApplyLeave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tarikh Mula</label>
                  <input type="date" required value={leaveStart} onChange={e => setLeaveStart(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tarikh Akhir</label>
                  <input type="date" required value={leaveEnd} onChange={e => setLeaveEnd(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 outline-none focus:border-amber-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Sebab Cuti</label>
                <textarea required value={leaveReason} onChange={e => setLeaveReason(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 outline-none focus:border-amber-500 min-h-[100px]" placeholder="Nyatakan sebab..." />
              </div>
              <Button type="submit" className="w-full">Hantar Permohonan</Button>
            </form>

            <div className="mt-8">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Sejarah Permohonan</h4>
              <div className="space-y-3">
                {DB.getLeaveRequests().filter(r => r.employeeId === employeeId).map(req => (
                  <div key={req.id} className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-slate-300">{formatDate(req.startDate)} - {formatDate(req.endDate)}</p>
                      <p className="text-sm text-slate-500 mt-1">{req.reason}</p>
                    </div>
                    <Badge status={req.status} />
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
};

const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [activeView, setActiveView] = useState<'dashboard' | 'employees' | 'attendance' | 'leaves' | 'database' | 'reports'>('dashboard');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ totalEmployees: 0, presentToday: 0, onLeaveToday: 0 });
  const [confirmLeaveAction, setConfirmLeaveAction] = useState<{id: string, status: LeaveStatus, employeeName: string} | null>(null);

  // Filters for Attendance
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterEmployeeId, setFilterEmployeeId] = useState('ALL');

  // Reports State
  const [reportMonth, setReportMonth] = useState(new Date().getMonth());
  const [reportYear, setReportYear] = useState(new Date().getFullYear());

  // Employee Management State
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formEmployeeName, setFormEmployeeName] = useState('');
  const [formEmployeeRole, setFormEmployeeRole] = useState<Role>(Role.WORKER);

  // Attendance Edit/Add State
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState<AttendanceRecord | null>(null);
  const [formEmpId, setFormEmpId] = useState('');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formCheckIn, setFormCheckIn] = useState('');
  const [formCheckOut, setFormCheckOut] = useState('');
  const [formStatus, setFormStatus] = useState<AttendanceStatus>(AttendanceStatus.PRESENT);

  // Cloud State
  const [cloudKey, setCloudKey] = useState('');
  const [cloudBinId, setCloudBinId] = useState('');
  const [isCloudLoading, setIsCloudLoading] = useState(false);

  const refreshAll = () => {
    const emps = DB.getEmployees();
    const atts = DB.getAttendanceRecords();
    const lvs = DB.getLeaveRequests();

    setEmployees(emps);
    setAttendance(atts);
    setLeaves(lvs);

    const today = getCurrentDateISO();
    setStats({
      totalEmployees: emps.length,
      presentToday: atts.filter(a => a.date === today && (a.status === AttendanceStatus.PRESENT || a.status === AttendanceStatus.LATE)).length,
      onLeaveToday: atts.filter(a => a.date === today && a.status === AttendanceStatus.ON_LEAVE).length // Approximate
    });

    const cloudConfig = DB.getCloudConfig();
    if (cloudConfig) {
      setCloudKey(cloudConfig.apiKey);
      setCloudBinId(cloudConfig.binId);
    }
  };

  useEffect(() => {
    refreshAll();
  }, []);

  // --- Employee Management ---

  const openEmployeeModal = (employee?: Employee) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormEmployeeName(employee.name);
      setFormEmployeeRole(employee.role);
    } else {
      setEditingEmployee(null);
      setFormEmployeeName('');
      setFormEmployeeRole(Role.WORKER);
    }
    setIsEmployeeModalOpen(true);
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEmployee) {
      DB.updateEmployee(editingEmployee.id, formEmployeeName, formEmployeeRole);
    } else {
      DB.addEmployee(formEmployeeName, formEmployeeRole);
    }
    setIsEmployeeModalOpen(false);
    refreshAll();
  };

  const handleDeleteEmployee = (id: string) => {
    if (confirm("Adakah anda pasti mahu membuang pekerja ini? Semua data berkaitan akan hilang.")) {
      DB.deleteEmployee(id);
      refreshAll();
    }
  };

  // --- Attendance Management ---
  const openAttendanceModal = (record?: AttendanceRecord) => {
    if (record) {
      setEditingAttendance(record);
      setFormEmpId(record.employeeId);
      setFormStartDate(record.date);
      setFormCheckIn(record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'}) : '');
      setFormCheckOut(record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'}) : '');
      setFormStatus(record.status);
    } else {
      setEditingAttendance(null);
      setFormEmpId(employees[0]?.id || '');
      setFormStartDate(getCurrentDateISO());
      setFormEndDate(getCurrentDateISO());
      setFormCheckIn('08:30');
      setFormCheckOut('17:30');
      setFormStatus(AttendanceStatus.PRESENT);
    }
    setIsAttendanceModalOpen(true);
  };

  const handleSaveAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    const employee = DB.getEmployeeById(formEmpId);
    if (!employee) return;

    // Helper to combine date and time to ISO
    const toIso = (date: string, time: string) => {
      if (!time) return null;
      return new Date(`${date}T${time}`).toISOString();
    };

    if (editingAttendance) {
      const updated: AttendanceRecord = {
        ...editingAttendance,
        date: formStartDate,
        checkInTime: toIso(formStartDate, formCheckIn),
        checkOutTime: toIso(formStartDate, formCheckOut),
        status: formStatus
      };
      DB.updateAttendanceRecord(updated);
    } else {
      // Logic for adding multiple days or single day
      // Simple range loop
      const start = new Date(formStartDate);
      const end = new Date(formEndDate);
      
      for (let d = start; d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        const newRec: AttendanceRecord = {
          id: crypto.randomUUID(),
          employeeId: formEmpId,
          employeeName: employee.name,
          date: dateStr,
          checkInTime: toIso(dateStr, formCheckIn),
          checkOutTime: toIso(dateStr, formCheckOut),
          status: formStatus
        };
        DB.manualAddAttendance(newRec);
      }
    }
    setIsAttendanceModalOpen(false);
    refreshAll();
  };

  const handleDeleteAttendance = (id: string) => {
    if (confirm("Padam rekod kehadiran ini?")) {
      DB.deleteAttendanceRecord(id);
      refreshAll();
    }
  };

  // --- Leave Logic ---
  const initiateLeaveAction = (id: string, status: LeaveStatus, employeeName: string) => {
    setConfirmLeaveAction({ id, status, employeeName });
  };

  const executeLeaveAction = () => {
    if (confirmLeaveAction) {
      DB.updateLeaveStatus(confirmLeaveAction.id, confirmLeaveAction.status);
      setConfirmLeaveAction(null);
      refreshAll();
    }
  };

  // --- Chart Data ---
  const leaveChartData = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const cutOff = thirtyDaysAgo.toISOString().split('T')[0];

    const stats: Record<string, { name: string; Lulus: number; Ditolak: number }> = {};
    employees.forEach(e => {
        stats[e.id] = { name: e.name.split(' ')[0], Lulus: 0, Ditolak: 0 }; 
    });

    leaves.forEach(l => {
        if (l.startDate >= cutOff && stats[l.employeeId]) {
            if (l.status === LeaveStatus.APPROVED) stats[l.employeeId].Lulus++;
            if (l.status === LeaveStatus.REJECTED) stats[l.employeeId].Ditolak++;
        }
    });

    return Object.values(stats).filter(s => s.Lulus > 0 || s.Ditolak > 0);
  }, [employees, leaves]);

  const statusPieData = useMemo(() => {
    const counts = { [AttendanceStatus.PRESENT]: 0, [AttendanceStatus.LATE]: 0, [AttendanceStatus.ABSENT]: 0, [AttendanceStatus.ON_LEAVE]: 0 };
    attendance.forEach(a => {
      if (counts[a.status] !== undefined) counts[a.status]++;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).filter(d => d.value > 0);
  }, [attendance]);

  const PIE_COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

  // --- Report Data Logic ---
  const monthlyReportData = useMemo(() => {
    // 1. Filter Attendance for the selected month/year
    const relevantAttendance = attendance.filter(r => {
        const d = new Date(r.date);
        return d.getMonth() === reportMonth && d.getFullYear() === reportYear;
    });

    // 2. Prepare Leave Data (Count days that overlap with the selected month)
    const leaveCounts: Record<string, number> = {};
    employees.forEach(e => leaveCounts[e.id] = 0);

    leaves.filter(l => l.status === LeaveStatus.APPROVED).forEach(l => {
        const start = new Date(l.startDate);
        const end = new Date(l.endDate);
        
        // Loop through days of the leave
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
             if (d.getMonth() === reportMonth && d.getFullYear() === reportYear) {
                 if (leaveCounts[l.employeeId] !== undefined) {
                     leaveCounts[l.employeeId]++;
                 }
             }
        }
    });

    // 3. Aggregate per employee
    return employees.map(emp => {
        const empAtt = relevantAttendance.filter(a => a.employeeId === emp.id);
        const present = empAtt.filter(a => a.status === AttendanceStatus.PRESENT).length;
        const late = empAtt.filter(a => a.status === AttendanceStatus.LATE).length;
        const totalPresent = present + late;
        const leaveDays = leaveCounts[emp.id] || 0;
        const salary = totalPresent * 40; // RM40 constant

        return {
            id: emp.id,
            name: emp.name,
            present,
            late,
            totalPresent,
            leaveDays,
            salary
        };
    });
  }, [attendance, leaves, employees, reportMonth, reportYear]);

  const handleExportReport = () => {
    const dataToExport = monthlyReportData.map(d => ({
       'Nama Pekerja': d.name,
       'Hadir (Hari)': d.present,
       'Lewat (Hari)': d.late,
       'Jumlah Kehadiran': d.totalPresent,
       'Cuti Diambil (Hari)': d.leaveDays,
       'Anggaran Gaji (RM)': d.salary
    }));
    downloadCSV(dataToExport, `Laporan_Bulanan_${reportMonth + 1}_${reportYear}.csv`);
  };

  // --- Cloud Logic ---
  const handleCloudSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCloudLoading(true);
    try {
      let binId = cloudBinId;
      if (!binId) {
        // Create new bin
        binId = await DB.initializeCloudBin(cloudKey);
        setCloudBinId(binId);
        alert(`Database Cloud berjaya dicipta! Bin ID: ${binId}`);
      }
      DB.saveCloudConfig(cloudKey, binId);
      alert("Konfigurasi disimpan.");
    } catch (err) {
      alert("Ralat sambungan Cloud: " + err);
    } finally {
      setIsCloudLoading(false);
    }
  };

  const handleCloudSyncUp = async () => {
    setIsCloudLoading(true);
    try {
      await DB.syncToCloud();
      alert("Data berjaya disimpan ke Cloud!");
    } catch (err) {
      alert("Gagal simpan ke Cloud: " + err);
    } finally {
      setIsCloudLoading(false);
    }
  };

  const handleCloudSyncDown = async () => {
    if (!confirm("Amaran: Ini akan menggantikan data tempatan dengan data dari Cloud. Teruskan?")) return;
    setIsCloudLoading(true);
    try {
      await DB.syncFromCloud();
      refreshAll();
      alert("Data berjaya diambil dari Cloud!");
    } catch (err) {
      alert("Gagal ambil dari Cloud: " + err);
    } finally {
      setIsCloudLoading(false);
    }
  };

  const handleCreateBackup = () => {
    const data = DB.createBackup();
    const filename = `backup_skp_${getCurrentDateISO()}.json`;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShareBackup = async () => {
    const data = DB.createBackup();
    const file = new File([JSON.stringify(data, null, 2)], `backup_skp_${getCurrentDateISO()}.json`, { type: 'application/json' });
    if (navigator.share) {
       try {
         await navigator.share({
            files: [file],
            title: 'Backup Sistem Kehadiran',
         });
       } catch (err) { console.error(err); }
    } else {
      alert("Fungsi kongsi tidak disokong pelayar ini.");
    }
  };

  const handleRestoreBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        DB.restoreBackup(data);
        refreshAll();
        alert("Data berjaya dipulihkan!");
      } catch (err) {
        alert("Fail tidak sah.");
      }
    };
    reader.readAsText(file);
  };

  const handleExportAttendance = () => {
     downloadCSV(filteredAttendance, `attendance_${getCurrentDateISO()}.csv`);
  };

  const handleExportLeaves = () => {
     downloadCSV(leaves, `leaves_${getCurrentDateISO()}.csv`);
  };

  const filteredAttendance = useMemo(() => {
    return attendance.filter(rec => {
      const matchDate = (!filterStartDate || rec.date >= filterStartDate) && (!filterEndDate || rec.date <= filterEndDate);
      const matchEmp = filterEmployeeId === 'ALL' || rec.employeeId === filterEmployeeId;
      return matchDate && matchEmp;
    });
  }, [attendance, filterStartDate, filterEndDate, filterEmployeeId]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col md:flex-row">
      
      {/* Sidebar (Desktop) / Bottom Nav (Mobile) */}
      <aside className="md:w-64 bg-slate-900 border-r border-slate-800 flex-shrink-0 hidden md:flex flex-col">
        <div className="p-6 border-b border-slate-800 flex justify-center">
           <Logo className="h-12 w-auto" />
        </div>
        <nav className="flex-1 p-4 space-y-2">
           <button onClick={() => setActiveView('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeView === 'dashboard' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
             <LayoutDashboard size={18} /> Dashboard
           </button>
           <button onClick={() => setActiveView('employees')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeView === 'employees' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
             <Users size={18} /> Pekerja
           </button>
           <button onClick={() => setActiveView('attendance')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeView === 'attendance' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
             <CalendarDays size={18} /> Kehadiran
           </button>
           <button onClick={() => setActiveView('leaves')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeView === 'leaves' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
             <Briefcase size={18} /> Permohonan Cuti
           </button>
           <button onClick={() => setActiveView('reports')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeView === 'reports' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
             <FileText size={18} /> Laporan
           </button>
           <button onClick={() => setActiveView('database')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeView === 'database' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
             <Database size={18} /> Pangkalan Data
           </button>
        </nav>
        <div className="p-4 border-t border-slate-800">
           <Button variant="secondary" onClick={onLogout} className="w-full justify-center text-slate-400 hover:text-white">
             <LogOut size={16} /> Log Keluar
           </Button>
        </div>
      </aside>

      {/* Mobile Nav */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-slate-900 border-t border-slate-800 z-50 flex justify-around p-2 pb-safe">
         <button onClick={() => setActiveView('dashboard')} className={`p-2 rounded-lg flex flex-col items-center gap-1 ${activeView === 'dashboard' ? 'text-amber-500' : 'text-slate-500'}`}><LayoutDashboard size={20} /><span className="text-[10px]">Home</span></button>
         <button onClick={() => setActiveView('attendance')} className={`p-2 rounded-lg flex flex-col items-center gap-1 ${activeView === 'attendance' ? 'text-amber-500' : 'text-slate-500'}`}><CalendarDays size={20} /><span className="text-[10px]">Rekod</span></button>
         <button onClick={() => setActiveView('leaves')} className={`p-2 rounded-lg flex flex-col items-center gap-1 ${activeView === 'leaves' ? 'text-amber-500' : 'text-slate-500'}`}><Briefcase size={20} /><span className="text-[10px]">Cuti</span></button>
         <button onClick={() => setActiveView('reports')} className={`p-2 rounded-lg flex flex-col items-center gap-1 ${activeView === 'reports' ? 'text-amber-500' : 'text-slate-500'}`}><FileText size={20} /><span className="text-[10px]">Laporan</span></button>
         <button onClick={() => setActiveView('employees')} className={`p-2 rounded-lg flex flex-col items-center gap-1 ${activeView === 'employees' ? 'text-amber-500' : 'text-slate-500'}`}><Users size={20} /><span className="text-[10px]">Pekerja</span></button>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto max-h-screen pb-20 md:pb-0">
        <div className="p-4 md:p-8">
          
          <div className="flex md:hidden justify-between items-center mb-6">
             <Logo className="h-8 w-auto" />
             <div className="flex gap-2">
               <NotificationBell recipientId="ADMIN" />
               <Button size="sm" variant="outline" onClick={onLogout} className="!p-2"><LogOut size={16}/></Button>
             </div>
          </div>
          
          <div className="hidden md:flex justify-end mb-6">
             <NotificationBell recipientId="ADMIN" />
          </div>

          {/* Dashboard View */}
          {activeView === 'dashboard' && (
             <div className="space-y-6 animate-fade-in">
               <h2 className="text-2xl font-bold text-slate-100">Panel Admin</h2>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <Card className="p-6 bg-gradient-to-br from-slate-800 to-slate-900 border-l-4 border-l-blue-500">
                    <div className="flex justify-between items-start">
                       <div>
                         <p className="text-slate-400 text-sm font-medium uppercase">Jumlah Pekerja</p>
                         <h3 className="text-3xl font-bold text-white mt-1">{stats.totalEmployees}</h3>
                       </div>
                       <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><Users size={24}/></div>
                    </div>
                 </Card>
                 <Card className="p-6 bg-gradient-to-br from-slate-800 to-slate-900 border-l-4 border-l-emerald-500">
                    <div className="flex justify-between items-start">
                       <div>
                         <p className="text-slate-400 text-sm font-medium uppercase">Hadir Hari Ini</p>
                         <h3 className="text-3xl font-bold text-white mt-1">{stats.presentToday}</h3>
                       </div>
                       <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400"><CheckCircle2 size={24}/></div>
                    </div>
                 </Card>
                 <Card className="p-6 bg-gradient-to-br from-slate-800 to-slate-900 border-l-4 border-l-amber-500">
                    <div className="flex justify-between items-start">
                       <div>
                         <p className="text-slate-400 text-sm font-medium uppercase">Cuti Hari Ini</p>
                         <h3 className="text-3xl font-bold text-white mt-1">{stats.onLeaveToday}</h3>
                       </div>
                       <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400"><Briefcase size={24}/></div>
                    </div>
                 </Card>
               </div>

               <div className="grid lg:grid-cols-2 gap-6">
                 <Card className="p-6">
                    <h3 className="text-lg font-bold text-slate-200 mb-4">Graf Kehadiran (7 Hari)</h3>
                    <div className="h-64">
                       <ResponsiveContainer width="100%" height="100%">
                         <BarChart data={
                           Array.from({length: 7}, (_, i) => {
                             const d = new Date();
                             d.setDate(d.getDate() - i);
                             const dateStr = d.toISOString().split('T')[0];
                             const count = attendance.filter(a => a.date === dateStr && (a.status === AttendanceStatus.PRESENT || a.status === AttendanceStatus.LATE)).length;
                             return { name: formatDate(dateStr).split(',')[0], hadir: count };
                           }).reverse()
                         }>
                           <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                           <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                           <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                           <Tooltip 
                             contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                             itemStyle={{ color: '#fbbf24' }}
                           />
                           <Bar dataKey="hadir" fill="#fbbf24" radius={[4, 4, 0, 0]} barSize={30} />
                         </BarChart>
                       </ResponsiveContainer>
                    </div>
                 </Card>
                 
                 <Card className="p-6">
                   <h3 className="text-lg font-bold text-slate-200 mb-4">Statistik Keseluruhan</h3>
                   <div className="h-64 flex items-center justify-center">
                     {attendance.length > 0 ? (
                       <ResponsiveContainer width="100%" height="100%">
                         <PieChart>
                            <Pie
                              data={statusPieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {statusPieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip 
                               contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                               itemStyle={{ color: '#fff' }}
                            />
                            <Legend />
                         </PieChart>
                       </ResponsiveContainer>
                     ) : (
                       <p className="text-slate-500 italic">Tiada data mencukupi.</p>
                     )}
                   </div>
                 </Card>
               </div>

                <Card className="p-6 mt-6">
                  <h3 className="text-lg font-bold text-slate-200 mb-4">Analisis Cuti (30 Hari Terakhir)</h3>
                  <div className="h-64">
                    {leaveChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={leaveChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                          <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                            itemStyle={{ color: '#fff' }}
                            cursor={{ fill: 'transparent' }}
                          />
                          <Legend />
                          <Bar dataKey="Lulus" fill="#10b981" radius={[4, 4, 0, 0]} name="Lulus" />
                          <Bar dataKey="Ditolak" fill="#ef4444" radius={[4, 4, 0, 0]} name="Ditolak" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-500 italic">
                        Tiada rekod cuti diproses dalam 30 hari terakhir.
                      </div>
                    )}
                  </div>
                </Card>
             </div>
          )}

          {/* Employees View */}
          {activeView === 'employees' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-100">Pengurusan Pekerja</h2>
                <Button onClick={() => openEmployeeModal()} className="bg-emerald-600 hover:bg-emerald-500 text-white border-none shadow-none">
                  <UserPlus size={18} /> Tambah Pekerja
                </Button>
              </div>

              <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-800 overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-950/50 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4 font-medium text-slate-400">Nama</th>
                      <th className="px-6 py-4 font-medium text-slate-400">Peranan</th>
                      <th className="px-6 py-4 font-medium text-slate-400">Tarikh Sertai</th>
                      <th className="px-6 py-4 font-medium text-slate-400">Gaji Semasa (Est)</th>
                      <th className="px-6 py-4 font-medium text-slate-400 text-right">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {employees.map(emp => (
                      <tr key={emp.id} className="hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-400">
                              {emp.name.substring(0,2).toUpperCase()}
                            </div>
                            <span className="font-medium text-slate-200">{emp.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${emp.role === Role.ADMIN ? 'bg-purple-900/30 text-purple-400 border border-purple-800/50' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                            {emp.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-400">{formatDate(emp.joinedDate)}</td>
                        <td className="px-6 py-4 text-emerald-400 font-mono">{formatCurrency(DB.calculateSalary(emp.id))}</td>
                        <td className="px-6 py-4 text-right">
                             <div className="flex items-center justify-end gap-2">
                              <button onClick={() => openEmployeeModal(emp)} className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded transition-colors" title="Edit">
                                <Pencil size={16} />
                              </button>
                              <button onClick={() => handleDeleteEmployee(emp.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition-colors" title="Buang">
                                <Trash2 size={16} />
                              </button>
                             </div>
                        </td>
                      </tr>
                    ))}
                    {employees.length === 0 && (
                      <tr><td colSpan={6} className="p-8 text-center text-slate-500 italic">Tiada pekerja didaftarkan.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Attendance View */}
          {activeView === 'attendance' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-slate-100">Rekod Kehadiran</h2>
                <div className="flex gap-2">
                  <Button onClick={() => openAttendanceModal()} className="bg-emerald-600 hover:bg-emerald-500 text-white border-none shadow-none">
                    <Plus size={16} /> Rekod Manual
                  </Button>
                  <Button variant="outline" onClick={handleExportAttendance} className="border-slate-700 text-slate-300 hover:bg-slate-800">
                    <Download size={16} /> Export CSV
                  </Button>
                </div>
              </div>

              {/* Filters */}
              <Card className="p-4 bg-slate-900/50 border border-slate-800">
                 <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="w-full md:w-auto">
                      <label className="text-xs text-slate-500 uppercase font-bold mb-1 block">Dari</label>
                      <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} className="bg-slate-950 border border-slate-700 rounded p-2 text-sm text-slate-300 outline-none focus:border-amber-500 w-full" />
                    </div>
                    <div className="w-full md:w-auto">
                      <label className="text-xs text-slate-500 uppercase font-bold mb-1 block">Hingga</label>
                      <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} className="bg-slate-950 border border-slate-700 rounded p-2 text-sm text-slate-300 outline-none focus:border-amber-500 w-full" />
                    </div>
                    <div className="w-full md:w-auto">
                      <label className="text-xs text-slate-500 uppercase font-bold mb-1 block">Pekerja</label>
                      <select value={filterEmployeeId} onChange={e => setFilterEmployeeId(e.target.value)} className="bg-slate-950 border border-slate-700 rounded p-2 text-sm text-slate-300 outline-none focus:border-amber-500 w-full min-w-[150px]">
                        <option value="ALL">Semua Pekerja</option>
                        {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                      </select>
                    </div>
                    <div className="w-full md:w-auto">
                      <Button variant="secondary" onClick={() => { setFilterStartDate(''); setFilterEndDate(''); setFilterEmployeeId('ALL'); }} className="w-full">
                        <X size={14} /> Reset
                      </Button>
                    </div>
                 </div>
              </Card>

              <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-800 overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-950/50 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4 font-medium text-slate-400">Pekerja</th>
                      <th className="px-6 py-4 font-medium text-slate-400">Tarikh</th>
                      <th className="px-6 py-4 font-medium text-slate-400">Masa</th>
                      <th className="px-6 py-4 font-medium text-slate-400">Status</th>
                      <th className="px-6 py-4 font-medium text-slate-400 text-right">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredAttendance.map(rec => (
                      <tr key={rec.id} className="hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-200">{rec.employeeName}</td>
                        <td className="px-6 py-4 text-slate-400">{formatDate(rec.date)}</td>
                        <td className="px-6 py-4 text-slate-400 font-mono text-xs">
                          In: {formatTime(rec.checkInTime)}
                          {rec.location && (
                             <a href={`https://www.google.com/maps/search/?api=1&query=${rec.location.lat},${rec.location.lng}`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="ml-2 inline-flex items-center text-amber-500 hover:text-amber-400"
                                title="Lihat Lokasi"
                             >
                               <MapPin size={12} />
                             </a>
                          )}
                          <br/>
                          Out: {formatTime(rec.checkOutTime)}
                        </td>
                        <td className="px-6 py-4">
                          <Badge status={rec.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                             <button onClick={() => openAttendanceModal(rec)} className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded transition-colors">
                               <Pencil size={16} />
                             </button>
                             <button onClick={() => handleDeleteAttendance(rec.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition-colors">
                               <Trash2 size={16} />
                             </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredAttendance.length === 0 && (
                      <tr><td colSpan={5} className="p-8 text-center text-slate-500 italic">Tiada rekod ditemui.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Leaves View */}
          {activeView === 'leaves' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-100">Permohonan Cuti</h2>
                <Button variant="outline" onClick={handleExportLeaves} className="border-slate-700 text-slate-300 hover:bg-slate-800">
                   <Download size={16} /> Export CSV
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {leaves.sort((a,b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()).map(req => (
                  <Card key={req.id} className={`p-6 border-l-4 ${
                    req.status === LeaveStatus.PENDING 
                      ? 'border-l-amber-500' 
                      : req.status === LeaveStatus.APPROVED 
                        ? 'border-emerald-500 border-l-emerald-500' 
                        : 'border-red-500 border-l-red-500'
                  }`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-slate-200">{req.employeeName}</h4>
                        <p className="text-xs text-slate-500 mt-1">{formatDate(req.startDate)} - {formatDate(req.endDate)}</p>
                      </div>
                      <Badge status={req.status} />
                    </div>
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 mb-4">
                      <p className="text-sm text-slate-400 italic">"{req.reason}"</p>
                    </div>
                    
                    {req.status === LeaveStatus.PENDING && (
                      <div className="flex gap-2 mt-4">
                        <Button onClick={() => initiateLeaveAction(req.id, LeaveStatus.APPROVED, req.employeeName)} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-sm py-1.5 shadow-none border border-emerald-500/50">
                          <CheckCircle2 size={16} className="mr-1" /> Lulus
                        </Button>
                        <Button onClick={() => initiateLeaveAction(req.id, LeaveStatus.REJECTED, req.employeeName)} className="flex-1 bg-red-600 hover:bg-red-500 text-white text-sm py-1.5 shadow-none border border-red-500/50">
                          <XCircle size={16} className="mr-1" /> Tolak
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
                {leaves.length === 0 && (
                   <div className="col-span-full text-center py-12 border-2 border-dashed border-slate-800 rounded-xl text-slate-500">
                     Tiada permohonan cuti setakat ini.
                   </div>
                )}
              </div>
            </div>
          )}

          {/* Reports View */}
          {activeView === 'reports' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-slate-100">Laporan Bulanan</h2>
                <Button variant="outline" onClick={handleExportReport} className="border-slate-700 text-slate-300 hover:bg-slate-800">
                   <Download size={16} /> Export Laporan CSV
                </Button>
              </div>

              {/* Controls */}
              <Card className="p-4 bg-slate-900/50 border border-slate-800">
                <div className="flex flex-col md:flex-row gap-4 items-center">
                   <div className="flex-1 w-full">
                     <label className="text-xs text-slate-500 uppercase font-bold mb-1 block">Bulan</label>
                     <select 
                        value={reportMonth} 
                        onChange={(e) => setReportMonth(parseInt(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-sm text-slate-300 outline-none focus:border-amber-500"
                     >
                        {Array.from({length: 12}, (_, i) => (
                          <option key={i} value={i}>{new Date(0, i).toLocaleDateString('ms-MY', {month: 'long'})}</option>
                        ))}
                     </select>
                   </div>
                   <div className="flex-1 w-full">
                     <label className="text-xs text-slate-500 uppercase font-bold mb-1 block">Tahun</label>
                     <input 
                        type="number" 
                        value={reportYear} 
                        onChange={(e) => setReportYear(parseInt(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-sm text-slate-300 outline-none focus:border-amber-500"
                     />
                   </div>
                </div>
              </Card>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <Card className="p-6 border-l-4 border-l-emerald-500">
                    <p className="text-slate-400 text-sm font-medium uppercase">Jumlah Gaji Dibayar (Anggaran)</p>
                    <h3 className="text-3xl font-bold text-emerald-400 mt-1">
                      {formatCurrency(monthlyReportData.reduce((acc, curr) => acc + curr.salary, 0))}
                    </h3>
                 </Card>
                 <Card className="p-6 border-l-4 border-l-blue-500">
                    <p className="text-slate-400 text-sm font-medium uppercase">Jumlah Hari Cuti Diambil</p>
                    <h3 className="text-3xl font-bold text-blue-400 mt-1">
                      {monthlyReportData.reduce((acc, curr) => acc + curr.leaveDays, 0)} <span className="text-lg text-slate-500">Hari</span>
                    </h3>
                 </Card>
              </div>

              {/* Detail Table */}
              <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-800 overflow-hidden">
                <div className="p-4 border-b border-slate-800 bg-slate-950/30">
                  <h3 className="font-bold text-slate-300 flex items-center gap-2">
                    <Table size={18} className="text-amber-500"/> Perincian Pekerja
                  </h3>
                </div>
                <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-950/50 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4 font-medium text-slate-400">Nama Pekerja</th>
                      <th className="px-6 py-4 font-medium text-slate-400 text-center">Hadir</th>
                      <th className="px-6 py-4 font-medium text-slate-400 text-center">Lewat</th>
                      <th className="px-6 py-4 font-medium text-slate-400 text-center">Jumlah Hari Kerja</th>
                      <th className="px-6 py-4 font-medium text-slate-400 text-center">Cuti (Hari)</th>
                      <th className="px-6 py-4 font-medium text-slate-400 text-right">Gaji (RM)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {monthlyReportData.map(d => (
                      <tr key={d.id} className="hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-200">{d.name}</td>
                        <td className="px-6 py-4 text-center text-slate-400">{d.present}</td>
                        <td className="px-6 py-4 text-center text-amber-500">{d.late}</td>
                        <td className="px-6 py-4 text-center font-bold text-slate-200">{d.totalPresent}</td>
                        <td className="px-6 py-4 text-center text-blue-400">{d.leaveDays}</td>
                        <td className="px-6 py-4 text-right font-mono text-emerald-400">{formatCurrency(d.salary)}</td>
                      </tr>
                    ))}
                    {monthlyReportData.length === 0 && (
                       <tr><td colSpan={6} className="p-8 text-center text-slate-500 italic">Tiada data untuk bulan ini.</td></tr>
                    )}
                  </tbody>
                </table>
                </div>
              </div>
            </div>
          )}

          {/* Database & Cloud View */}
          {activeView === 'database' && (
             <div className="space-y-6">
               <h2 className="text-2xl font-bold text-slate-100">Pangkalan Data</h2>
               
               {/* Cloud Sync Section */}
               <Card className="p-6 border border-indigo-500/20 bg-indigo-950/10">
                 <div className="flex items-center gap-3 mb-6">
                   <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                     <Cloud size={24} />
                   </div>
                   <div>
                     <h3 className="text-lg font-bold text-indigo-100">Cloud Server (Online Sync)</h3>
                     <p className="text-xs text-indigo-300">Simpan dan akses data dari mana-mana peranti menggunakan JSONBin.io</p>
                   </div>
                 </div>

                 <div className="grid md:grid-cols-2 gap-8">
                    <form onSubmit={handleCloudSetup} className="space-y-4">
                       <div>
                         <label className="block text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2">API Key (Master Key)</label>
                         <div className="relative">
                            <input 
                              type="password" 
                              value={cloudKey}
                              onChange={(e) => setCloudKey(e.target.value)}
                              placeholder="Kelek di sini..."
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2 pl-3 pr-10 text-slate-300 focus:border-indigo-500 outline-none"
                            />
                            <Key size={14} className="absolute right-3 top-3 text-slate-600" />
                         </div>
                         <a href="https://jsonbin.io/app/api-keys" target="_blank" rel="noreferrer" className="text-[10px] text-indigo-400 hover:underline mt-1 block">Dapatkan API Key di sini</a>
                       </div>

                       <div>
                         <label className="block text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2">Bin ID (Database ID)</label>
                         <input 
                            type="text" 
                            value={cloudBinId}
                            onChange={(e) => setCloudBinId(e.target.value)}
                            placeholder={cloudBinId ? cloudBinId : "Biarkan kosong untuk cipta baru"}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-300 focus:border-indigo-500 outline-none font-mono text-xs"
                          />
                       </div>

                       <Button type="submit" variant="primary" disabled={isCloudLoading} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white border-none">
                         {isCloudLoading ? 'Memproses...' : (cloudBinId ? 'Kemaskini Config' : 'Sambung & Cipta Database')}
                       </Button>
                    </form>

                    <div className="flex flex-col justify-center space-y-4 border-t md:border-t-0 md:border-l border-slate-700 pt-6 md:pt-0 md:pl-8">
                       <Button onClick={handleCloudSyncUp} disabled={!cloudBinId || isCloudLoading} className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-600 hover:border-indigo-500 flex flex-col gap-1 h-auto">
                          <Upload size={24} className="mb-1" />
                          <span className="font-bold">Simpan ke Cloud</span>
                          <span className="text-[10px] opacity-70">Laptop → Server</span>
                       </Button>
                       
                       <Button onClick={handleCloudSyncDown} disabled={!cloudBinId || isCloudLoading} className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-600 hover:border-emerald-500 flex flex-col gap-1 h-auto">
                          <Download size={24} className="mb-1" />
                          <span className="font-bold">Ambil dari Cloud</span>
                          <span className="text-[10px] opacity-70">Server → Laptop/Phone</span>
                       </Button>
                    </div>
                 </div>
               </Card>

               {/* Local Backup Section */}
               <Card className="p-6">
                 <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                   <Save size={20} className="text-amber-500" /> Sandaran Manual (Offline)
                 </h3>
                 <p className="text-sm text-slate-400 mb-6">Muat turun data sebagai fail JSON untuk simpanan selamat atau pemindahan manual ke peranti lain.</p>
                 
                 <div className="flex flex-col md:flex-row gap-4">
                   <div className="flex-1 space-y-3">
                     <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Eksport Data</p>
                     <div className="flex gap-2">
                        <Button onClick={handleCreateBackup} variant="secondary" className="flex-1 justify-center">
                          <Download size={18} /> Muat Turun Fail
                        </Button>
                        <Button onClick={handleShareBackup} className="flex-1 justify-center bg-blue-600 hover:bg-blue-500 text-white shadow-none">
                          <Share2 size={18} /> Kongsi Fail
                        </Button>
                     </div>
                   </div>
                   
                   <div className="flex-1 space-y-3">
                     <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Import Data</p>
                     <label className="flex items-center justify-center w-full px-4 py-2 border-2 border-dashed border-slate-700 rounded-lg cursor-pointer hover:border-amber-500/50 hover:bg-slate-800 transition-all group">
                        <FileJson size={20} className="text-slate-500 group-hover:text-amber-500 mr-3" />
                        <span className="text-sm text-slate-400 group-hover:text-slate-200">Pilih Fail Sandaran (.json)</span>
                        <input type="file" accept=".json" onChange={handleRestoreBackup} className="hidden" />
                     </label>
                   </div>
                 </div>
               </Card>

               <Card className="p-6 bg-red-950/10 border-red-900/20">
                 <h3 className="text-lg font-bold text-red-500 mb-2 flex items-center gap-2">
                   <AlertTriangle size={20} /> Zon Bahaya
                 </h3>
                 <p className="text-sm text-slate-400 mb-4">Tindakan ini akan memadam semua data pekerja dan rekod kehadiran dari pelayar ini.</p>
                 <Button variant="danger" onClick={() => { if(confirm("ADAKAH ANDA PASTI? Semua data akan hilang!")) { localStorage.clear(); window.location.reload(); } }}>
                   Reset Keseluruhan Sistem
                 </Button>
               </Card>
             </div>
          )}

        </div>
      </main>
      
      {/* Leave Action Modal */}
      {confirmLeaveAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <Card className="w-full max-w-sm p-6 border border-amber-500/30">
            <h3 className="text-lg font-bold text-slate-100 mb-2">Pengesahan</h3>
            <p className="text-slate-400 mb-6">
              Adakah anda pasti mahu <strong className={confirmLeaveAction.status === LeaveStatus.APPROVED ? 'text-emerald-400' : 'text-red-400'}>{confirmLeaveAction.status === LeaveStatus.APPROVED ? 'MELULUSKAN' : 'MENOLAK'}</strong> permohonan cuti untuk {confirmLeaveAction.employeeName}?
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setConfirmLeaveAction(null)} className="flex-1">Batal</Button>
              <Button onClick={executeLeaveAction} className={`flex-1 ${confirmLeaveAction.status === LeaveStatus.APPROVED ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'} text-white border-none shadow-none`}>
                Sahkan
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Attendance Edit/Add Modal */}
      {isAttendanceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
           <Card className="w-full max-w-lg p-6 border border-slate-700 bg-slate-900">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-100">{editingAttendance ? 'Kemaskini Rekod' : 'Tambah Rekod Manual'}</h3>
                <button onClick={() => setIsAttendanceModalOpen(false)} className="text-slate-500 hover:text-white"><X size={20}/></button>
              </div>
              
              <form onSubmit={handleSaveAttendance} className="space-y-4">
                 <div>
                   <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Pekerja</label>
                   <select 
                     value={formEmpId} 
                     onChange={e => setFormEmpId(e.target.value)}
                     disabled={!!editingAttendance} // Disable changing employee if editing existing record
                     className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 focus:border-amber-500 outline-none"
                   >
                     {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                   </select>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tarikh {editingAttendance ? '' : 'Mula'}</label>
                     <input type="date" required value={formStartDate} onChange={e => setFormStartDate(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 outline-none focus:border-amber-500" />
                   </div>
                   {!editingAttendance && (
                     <div>
                       <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tarikh Akhir</label>
                       <input type="date" value={formEndDate} onChange={e => setFormEndDate(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 outline-none focus:border-amber-500" />
                     </div>
                   )}
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Masa Masuk</label>
                     <input type="time" value={formCheckIn} onChange={e => setFormCheckIn(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 outline-none focus:border-amber-500" />
                   </div>
                   <div>
                     <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Masa Keluar</label>
                     <input type="time" value={formCheckOut} onChange={e => setFormCheckOut(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 outline-none focus:border-amber-500" />
                   </div>
                 </div>

                 <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Status</label>
                    <select value={formStatus} onChange={e => setFormStatus(e.target.value as AttendanceStatus)} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 outline-none focus:border-amber-500">
                       {Object.values(AttendanceStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                 </div>

                 <Button type="submit" className="w-full mt-4">Simpan Rekod</Button>
              </form>
           </Card>
        </div>
      )}

      {/* Employee Edit/Add Modal */}
      {isEmployeeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
           <Card className="w-full max-w-md p-6 border border-slate-700 bg-slate-900">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-100">{editingEmployee ? 'Kemaskini Pekerja' : 'Tambah Pekerja Baru'}</h3>
                <button onClick={() => setIsEmployeeModalOpen(false)} className="text-slate-500 hover:text-white"><X size={20}/></button>
              </div>
              
              <form onSubmit={handleSaveEmployee} className="space-y-4">
                 <div>
                   <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Nama Penuh</label>
                   <input 
                     type="text" 
                     required 
                     value={formEmployeeName} 
                     onChange={e => setFormEmployeeName(e.target.value)} 
                     className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 outline-none focus:border-amber-500"
                     placeholder="Nama pekerja..." 
                   />
                 </div>

                 <div>
                   <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Peranan</label>
                   <select 
                     value={formEmployeeRole} 
                     onChange={e => setFormEmployeeRole(e.target.value as Role)} 
                     className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 focus:border-amber-500 outline-none"
                   >
                     <option value={Role.WORKER}>Pekerja Biasa (Worker)</option>
                     <option value={Role.ADMIN}>Admin</option>
                   </select>
                   <p className="text-[10px] text-slate-500 mt-2">
                     * Admin mempunyai akses penuh ke dashboard ini. 
                     * Pekerja hanya boleh akses dashboard pekerja.
                   </p>
                 </div>

                 <Button type="submit" className="w-full mt-4">{editingEmployee ? 'Simpan Perubahan' : 'Tambah Pekerja'}</Button>
              </form>
           </Card>
        </div>
      )}

    </div>
  );
};

export default function App() {
  const [role, setRole] = useState<Role | null>(null);
  const [employeeId, setEmployeeId] = useState<string>('');

  const handleLogin = (userRole: Role, id?: string) => {
    setRole(userRole);
    if (id) setEmployeeId(id);
  };

  const handleLogout = () => {
    setRole(null);
    setEmployeeId('');
  };

  if (!role) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  if (role === Role.ADMIN) {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  return <WorkerDashboard employeeId={employeeId} onLogout={handleLogout} />;
}
