// User types
export type UserRole = 'admin' | 'client' | 'logist';

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  full_name: string | null;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Parcel types
export type ParcelStatus = 'CREATED' | 'ASSIGNED' | 'RECEIVED' | 'SHIPPED' | 'PAID' | 'ARCHIVED';

export interface Parcel {
  id: string;
  client_id: string;
  logist_id: string | null;
  status: ParcelStatus;
  description: string | null;
  weight_kg: number | null;
  tracking_number: string | null;
  created_at: string;
  updated_at: string;
  assigned_at: string | null;
  received_at: string | null;
  shipped_at: string | null;
  paid_at: string | null;
  // Joined fields
  client?: Profile;
  logist?: Profile;
}

export interface ParcelWithDetails extends Parcel {
  client: Profile;
  logist: Profile | null;
  uploads: Upload[];
  statuses: ParcelStatusHistory[];
}

// Parcel status history
export interface ParcelStatusHistory {
  id: string;
  parcel_id: string;
  status: ParcelStatus;
  changed_by_id: string;
  notes: string | null;
  created_at: string;
  changed_by?: Profile;
}

// Uploads
export type FileType = 'label' | 'payment_confirmation' | 'photo' | 'video';

export interface Upload {
  id: string;
  parcel_id: string;
  file_type: FileType;
  file_name: string;
  file_url: string;
  file_size_bytes: number | null;
  uploaded_by_id: string;
  created_at: string;
}

// Notifications
export type NotificationEventType = 
  | 'PARCEL_CREATED' 
  | 'PARCEL_ASSIGNED' 
  | 'PARCEL_RECEIVED' 
  | 'PARCEL_SHIPPED' 
  | 'PARCEL_PAID'
  | 'PARCEL_ARCHIVED';

export interface Notification {
  id: string;
  user_id: string;
  parcel_id: string | null;
  event_type: NotificationEventType;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

// Logist availability
export interface LogistAvailable {
  id: string;
  logist_id: string;
  service_address: string;
  coverage_area: string | null;
  is_active: boolean;
  created_at: string;
  logist?: Profile;
}

// Form types
export interface CreateParcelForm {
  logist_id: string;
  description: string;
  weight_kg: number;
}

export interface CreateUserForm {
  email: string;
  password: string;
  role: UserRole;
  full_name: string;
}

// Filter types
export interface ParcelFilters {
  status?: ParcelStatus | 'ALL';
  search?: string;
  logist_id?: string;
}

export interface UserFilters {
  role?: UserRole | 'ALL';
  search?: string;
  is_active?: boolean;
}

// Pagination
export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

// API Response types
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}
