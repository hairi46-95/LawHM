import { Employee, AttendanceRecord, LeaveRequest, Role, AttendanceStatus, LeaveStatus, Notification } from '../types';
import { getCurrentDateISO } from '../constants';

const STORAGE_KEYS = {
  EMPLOYEES: 'skp_employees',
  ATTENDANCE: 'skp_attendance',
  LEAVE: 'skp_leaves',
  NOTIFICATIONS: 'skp_notifications',
  CLOUD_CONFIG: 'skp_cloud_config'
};

interface CloudConfig {
  apiKey: string;
  binId: string;
}

// Initial Seed Data
const seedData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.EMPLOYEES)) {
    const employees: Employee[] = [
      { id: '1', name: 'Bushra', role: Role.WORKER, joinedDate: new Date().toISOString() },
      { id: '2', name: 'Fahmi', role: Role.WORKER, joinedDate: new Date().toISOString() },
    ];
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  }
  
  if (!localStorage.getItem(STORAGE_KEYS.ATTENDANCE)) {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.LEAVE)) {
    localStorage.setItem(STORAGE_KEYS.LEAVE, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([]));
  }
};

seedData();

// --- Employees ---
export const getEmployees = (): Employee[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.EMPLOYEES) || '[]');
};

export const getEmployeeById = (id: string): Employee | undefined => {
  return getEmployees().find(e => e.id === id);
};

export const addEmployee = (name: string, role: Role = Role.WORKER): Employee => {
  const employees = getEmployees();
  const newEmployee: Employee = {
    id: crypto.randomUUID(),
    name,
    role,
    joinedDate: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify([...employees, newEmployee]));
  return newEmployee;
};

export const updateEmployee = (id: string, name: string, role: Role): void => {
  const employees = getEmployees();
  const index = employees.findIndex(e => e.id === id);
  if (index !== -1) {
    employees[index] = { ...employees[index], name, role };
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  }
};

export const deleteEmployee = (id: string): void => {
  const employees = getEmployees();
  const updated = employees.filter(e => e.id !== id);
  localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(updated));
};

// --- Notifications ---
export const getNotifications = (recipientId: string): Notification[] => {
  const allNotes: Notification[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
  // Return notifications for specific user OR 'ADMIN' generic role if user is checking admin
  return allNotes.filter(n => n.recipientId === recipientId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const createNotification = (recipientId: string, message: string, type: 'info' | 'success' | 'alert' = 'info') => {
  const allNotes: Notification[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
  const newNote: Notification = {
    id: crypto.randomUUID(),
    recipientId,
    message,
    date: new Date().toISOString(),
    isRead: false,
    type
  };
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([newNote, ...allNotes]));
};

export const markNotificationRead = (id: string) => {
  const allNotes: Notification[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
  const updated = allNotes.map(n => n.id === id ? { ...n, isRead: true } : n);
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(updated));
};

export const clearAllNotifications = (recipientId: string) => {
  const allNotes: Notification[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
  const kept = allNotes.filter(n => n.recipientId !== recipientId);
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(kept));
};

// --- Attendance ---
export const getAttendanceRecords = (): AttendanceRecord[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE) || '[]');
};

export const getAttendanceByEmployee = (employeeId: string): AttendanceRecord[] => {
  return getAttendanceRecords()
    .filter(r => r.employeeId === employeeId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const getTodayAttendance = (employeeId: string): AttendanceRecord | undefined => {
  const today = getCurrentDateISO();
  return getAttendanceRecords().find(r => r.employeeId === employeeId && r.date === today);
};

export const clockIn = (employeeId: string, location?: {lat: number, lng: number}): AttendanceRecord => {
  const employees = getEmployees();
  const employee = employees.find(e => e.id === employeeId);
  if (!employee) throw new Error("Employee not found");

  const now = new Date();
  const dateStr = getCurrentDateISO();
  
  // Determine status based on time (8:30 AM limit)
  const isLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 30);
  
  const newRecord: AttendanceRecord = {
    id: crypto.randomUUID(),
    employeeId,
    employeeName: employee.name,
    date: dateStr,
    checkInTime: now.toISOString(),
    checkOutTime: null,
    status: isLate ? AttendanceStatus.LATE : AttendanceStatus.PRESENT,
    location
  };

  const records = getAttendanceRecords();
  // Remove existing today record if any (prevent duplicates)
  const filtered = records.filter(r => !(r.employeeId === employeeId && r.date === dateStr));
  
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify([...filtered, newRecord]));
  return newRecord;
};

export const clockOut = (employeeId: string): AttendanceRecord => {
  const records = getAttendanceRecords();
  const today = getCurrentDateISO();
  const index = records.findIndex(r => r.employeeId === employeeId && r.date === today);

  if (index === -1) throw new Error("No check-in record found for today");

  records[index].checkOutTime = new Date().toISOString();
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(records));
  return records[index];
};

export const manualAddAttendance = (record: AttendanceRecord) => {
  const records = getAttendanceRecords();
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify([...records, record]));
};

export const updateAttendanceRecord = (record: AttendanceRecord) => {
  const records = getAttendanceRecords();
  const index = records.findIndex(r => r.id === record.id);
  if (index !== -1) {
    records[index] = record;
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(records));
  }
};

export const deleteAttendanceRecord = (id: string) => {
  const records = getAttendanceRecords();
  const updated = records.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(updated));
};

// --- Leaves ---
export const getLeaveRequests = (): LeaveRequest[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.LEAVE) || '[]');
};

export const applyLeave = (employeeId: string, startDate: string, endDate: string, reason: string): void => {
  const employee = getEmployeeById(employeeId);
  if (!employee) return;

  const request: LeaveRequest = {
    id: crypto.randomUUID(),
    employeeId,
    employeeName: employee.name,
    startDate,
    endDate,
    reason,
    status: LeaveStatus.PENDING
  };

  const leaves = getLeaveRequests();
  localStorage.setItem(STORAGE_KEYS.LEAVE, JSON.stringify([...leaves, request]));
  
  // Notify Admin
  createNotification('ADMIN', `Permohonan Cuti Baru: ${employee.name} (${startDate})`, 'info');
};

export const updateLeaveStatus = (requestId: string, status: LeaveStatus): void => {
  const leaves = getLeaveRequests();
  const index = leaves.findIndex(l => l.id === requestId);
  
  if (index !== -1) {
    leaves[index].status = status;
    localStorage.setItem(STORAGE_KEYS.LEAVE, JSON.stringify(leaves));
    
    // Notify Worker
    const type = status === LeaveStatus.APPROVED ? 'success' : 'alert';
    const msg = status === LeaveStatus.APPROVED ? 'Permohonan cuti anda telah LULUS.' : 'Permohonan cuti anda telah DITOLAK.';
    createNotification(leaves[index].employeeId, msg, type);
  }
};

// --- Stats ---
export const calculateSalary = (employeeId: string): number => {
  const records = getAttendanceByEmployee(employeeId);
  // Simple logic: If present or late, they get paid RM40
  const daysWorked = records.filter(r => 
    r.status === AttendanceStatus.PRESENT || r.status === AttendanceStatus.LATE
  ).length;
  return daysWorked * 40;
};

// --- Backup & Restore ---
export const createBackup = () => {
  return {
    employees: JSON.parse(localStorage.getItem(STORAGE_KEYS.EMPLOYEES) || '[]'),
    attendance: JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE) || '[]'),
    leaves: JSON.parse(localStorage.getItem(STORAGE_KEYS.LEAVE) || '[]'),
    notifications: JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]'),
    meta: {
      version: '1.0',
      date: new Date().toISOString()
    }
  };
};

export const restoreBackup = (data: any) => {
  if (!data.employees || !Array.isArray(data.employees)) throw new Error("Format Fail Pekerja Tidak Sah");
  if (!data.attendance || !Array.isArray(data.attendance)) throw new Error("Format Fail Kehadiran Tidak Sah");
  
  localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(data.employees));
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(data.attendance));
  localStorage.setItem(STORAGE_KEYS.LEAVE, JSON.stringify(data.leaves || []));
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(data.notifications || []));
};

// --- Cloud Sync (JSONBin) ---

export const getCloudConfig = (): CloudConfig | null => {
  const config = localStorage.getItem(STORAGE_KEYS.CLOUD_CONFIG);
  return config ? JSON.parse(config) : null;
};

export const saveCloudConfig = (apiKey: string, binId: string) => {
  localStorage.setItem(STORAGE_KEYS.CLOUD_CONFIG, JSON.stringify({ apiKey, binId }));
};

export const initializeCloudBin = async (apiKey: string): Promise<string> => {
  // Create a new bin with current data
  const data = createBackup();
  const response = await fetch('https://api.jsonbin.io/v3/b', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Master-Key': apiKey,
      'X-Bin-Name': 'Sistem_Kehadiran_DB'
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) throw new Error("Gagal mencipta Cloud Database");
  
  const result = await response.json();
  return result.metadata.id;
};

export const syncToCloud = async (): Promise<void> => {
  const config = getCloudConfig();
  if (!config) throw new Error("Konfigurasi Cloud tidak ditemui");

  const data = createBackup();
  
  const response = await fetch(`https://api.jsonbin.io/v3/b/${config.binId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Master-Key': config.apiKey
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) throw new Error("Gagal menyimpan ke Cloud");
};

export const syncFromCloud = async (): Promise<void> => {
  const config = getCloudConfig();
  if (!config) throw new Error("Konfigurasi Cloud tidak ditemui");

  const response = await fetch(`https://api.jsonbin.io/v3/b/${config.binId}/latest`, {
    method: 'GET',
    headers: {
      'X-Master-Key': config.apiKey
    }
  });

  if (!response.ok) throw new Error("Gagal mengambil data dari Cloud");

  const result = await response.json();
  // JSONBin wraps data in 'record' key usually, unless simplified
  const dbData = result.record;
  restoreBackup(dbData);
};