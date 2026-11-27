import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    flash?: {
        success?: string;
        error?: string;
    };
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'owner' | 'user';
    phone?: string | null;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    parking_slots_count?: number;
    bookings_count?: number;
    [key: string]: unknown;
}

export interface ParkingSlot {
    id: number;
    user_id: number;
    name: string;
    description: string | null;
    address: string;
    city: string;
    location_details: string | null;
    hourly_rate: number;
    daily_rate: number;
    monthly_rate: number;
    total_spots: number;
    available_spots: number;
    vehicle_types: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    owner?: User;
    bookings_count?: number;
}

export interface Booking {
    id: number;
    booking_number: string;
    user_id: number;
    parking_slot_id: number;
    booking_type: 'hourly' | 'daily' | 'monthly';
    start_time: string;
    end_time: string;
    duration: number;
    total_price: number;
    vehicle_number: string;
    vehicle_type: string;
    payment_status: 'paid' | 'pending' | 'cancelled';
    payment_method: string;
    status: 'confirmed' | 'completed' | 'cancelled';
    notes: string | null;
    created_at: string;
    user?: User;
    parking_slot?: ParkingSlot;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
}
