export type Lang = 'ar' | 'en'
export type Theme = 'dark' | 'light'

export type RoleKey =
  | 'super_admin' | 'plant_manager' | 'production_manager'
  | 'maintenance_engineer' | 'quality_inspector' | 'operator'

export type Perm =
  | 'view.dashboard' | 'view.machines' | 'view.production' | 'edit.production'
  | 'view.maintenance' | 'edit.maintenance' | 'view.employees' | 'edit.employees'
  | 'view.iot' | 'edit.iot' | 'view.alerts' | 'edit.alerts' | 'view.analytics'
  | 'view.reports' | 'view.inventory' | 'edit.inventory' | 'view.settings'
  | 'view.admin'

export type MachineStatus = 'running' | 'idle' | 'maintenance' | 'fault'
export type Severity = 'critical' | 'high' | 'medium' | 'low'
export type OrderStatus = 'planned' | 'running' | 'paused' | 'done'
export type AlertStatus = 'active' | 'ack' | 'resolved'
export type ReqStatus = 'open' | 'progress' | 'done'

export interface Factory { id: string; name: string; nameEn: string; city: string; cityEn: string; lines: string[] }

export interface Machine {
  id: string; code: string; name: string; nameEn: string;
  factoryId: string; line: string;
  status: MachineStatus; criticality: 'high' | 'medium' | 'low';
  oee: number; availability: number; performance: number; quality: number;
  temp: number; vibration: number; power: number;
  installedAt: string; nextService: string; hours: number;
  trend: number[];
}

export interface WorkOrder {
  id: string; code: string; product: string; productEn: string;
  factoryId: string; line: string; machineId: string;
  qty: number; done: number; status: OrderStatus;
  due: string; priority: "high" | "medium" | "low"; createdAt: number
}

export interface MaintRequest {
  id: string; code: string; machineId: string; factoryId: string;
  issue: string; issueEn: string; severity: Severity; status: ReqStatus;
  raisedAt: number; assignee: string; type: "corrective" | "preventive";
}

export interface Alert {
  id: string; machineId: string; factoryId: string;
  kind: 'temp' | 'vibration' | 'quality' | 'stop' | 'maintenance';
  severity: Severity; status: AlertStatus;
  message: string; messageEn: string; ts: number; ackedBy?: string;
}

export interface Employee {
  id: string; name: string; nameEn: string; factoryId: string;
  role: string; roleEn: string; shift: 'A' | 'B' | 'C'; line: string;
  present: boolean; phone: string; rating: number;
}

export interface Part {
  id: string; sku: string; name: string; nameEn: string; factoryId: string;
  qty: number; min: number; unit: string; cost: number; supplier: string;
}

export interface ReportRecord { id: string; name: string; nameEn: string; rows: number; at: number; kind: string }

export interface SensorState { temp: number; vibration: number; pressure: number; power: number; rpm: number; ts: number }

export interface Settings {
  thresholds: { temp: number; vibration: number; pressure: number }
  companyName: string
  compact: boolean
  sound: boolean
}
