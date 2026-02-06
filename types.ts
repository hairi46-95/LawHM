export enum Role {
  ADMIN = 'ADMIN',
  WORKER = 'WORKER'
}

export enum AttendanceStatus {
  PRESENT = 'Hadir',
  LATE = 'Lewat',
  ABSENT = 'Tidak Hadir',
  ON_LEAVE = 'Cuti'
}

export enum LeaveStatus {
  PENDING = 'Pending',
  APPROVED = 'Lulus',
  REJECTED = 'Ditolak'
}

export interface Employee {
  id: string;
  name: string;
  role: Role;
  joinedDate: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  checkInTime: string | null; // ISO string
  checkOutTime: string | null; // ISO string
  status: AttendanceStatus;
  location?: { lat: number; lng: number };
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
}

export interface Notification {
  id: string;
  recipientId: string; // 'ADMIN' for all admins, or specific employeeId
  message: string;
  date: string;
  isRead: boolean;
  type: 'info' | 'success' | 'alert';
}

export interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  onLeaveToday: number;
}