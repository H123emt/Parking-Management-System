import AppLayout from '@/layouts/app-layout';
import { type Booking, type BreadcrumbItem, type ParkingSlot } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowUpRight,
    Building2,
    CalendarCheck,
    Car,
    CheckCircle2,
    CircleDollarSign,
    Clock,
    Compass,
    DollarSign,
    MapPin,
    ParkingSquare,
    Plus,
    Shield,
    Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface DashboardProps {
    role: 'admin' | 'owner' | 'user';
    stats: Record<string, number>;
    my_slots?: ParkingSlot[];
    recent_bookings?: Booking[];
    recent_slots?: ParkingSlot[];
    available_slots?: ParkingSlot[];
    my_bookings?: Booking[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard({
    role,
    stats,
    my_slots = [],
    recent_bookings = [],
    recent_slots = [],
    available_slots = [],
    my_bookings = [],
}: DashboardProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${role.toUpperCase()} Dashboard - ParkingApp`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header Greeting Banner */}
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between rounded-xl border border-border bg-card p-6 shadow-xs">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary capitalize">
                                {role} Portal
                            </span>
                        </div>
                        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                            Welcome back to ParkingApp
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {role === 'admin' && 'Manage all parking spaces, registered owners, users, and transactions across the platform.'}
                            {role === 'owner' && 'Monitor your parking spots, set hourly/daily/monthly tariffs, and track incoming customer bookings.'}
                            {role === 'user' && 'Discover parking spots near your destination, compare rates, and book with one-click dummy checkout.'}
                        </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 md:pt-0">
                        {role === 'owner' && (
                            <Link href="/slots">
                                <Button className="gap-2">
                                    <Plus className="h-4 w-4" />
                                    Add Parking Space
                                </Button>
                            </Link>
                        )}
                        {role === 'user' && (
                            <Link href="/slots/browse">
                                <Button className="gap-2">
                                    <Compass className="h-4 w-4" />
                                    Find Parking Space
                                </Button>
                            </Link>
                        )}
                        {role === 'admin' && (
                            <Link href="/admin/users">
                                <Button variant="outline" className="gap-2">
                                    <Users className="h-4 w-4" />
                                    Manage Users
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>

                {/* 1. ADMIN DASHBOARD */}
                {role === 'admin' && (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            <StatCard title="Total Drivers" value={stats.total_users ?? 0} icon={Users} color="text-blue-500" />
                            <StatCard title="Space Owners" value={stats.total_owners ?? 0} icon={Building2} color="text-amber-500" />
                            <StatCard title="Parking Spaces" value={stats.total_slots ?? 0} icon={ParkingSquare} color="text-purple-500" />
                            <StatCard title="Total Bookings" value={stats.total_bookings ?? 0} icon={CalendarCheck} color="text-emerald-500" />
                            <StatCard
                                title="Platform Revenue"
                                value={`$${Number(stats.total_revenue ?? 0).toFixed(2)}`}
                                icon={CircleDollarSign}
                                color="text-emerald-600"
                            />
                        </div>

                        <div className="grid gap-6 lg:grid-cols-2">
                            {/* Recent Bookings */}
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-base font-semibold">Latest Platform Bookings</CardTitle>
                                        <CardDescription>Real-time vehicle reservations</CardDescription>
                                    </div>
                                    <Link href="/bookings" className="text-xs text-primary hover:underline flex items-center gap-1">
                                        View All <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {recent_bookings.length === 0 ? (
                                            <p className="text-sm text-muted-foreground py-4 text-center">No bookings yet.</p>
                                        ) : (
                                            recent_bookings.map((booking) => (
                                                <div key={booking.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-semibold text-foreground">{booking.booking_number}</span>
                                                            <span className="text-xs text-muted-foreground">({booking.vehicle_number})</span>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground">
                                                            By <span className="font-medium text-foreground">{booking.user?.name}</span> at {booking.parking_slot?.name}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-semibold text-emerald-600">${Number(booking.total_price).toFixed(2)}</p>
                                                        <span className="inline-block rounded-full bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300 capitalize">
                                                            {booking.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Recent Parking Spaces */}
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-base font-semibold">Recently Listed Spaces</CardTitle>
                                        <CardDescription>Managed parking locations</CardDescription>
                                    </div>
                                    <Link href="/slots" className="text-xs text-primary hover:underline flex items-center gap-1">
                                        View All <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {recent_slots.length === 0 ? (
                                            <p className="text-sm text-muted-foreground py-4 text-center">No parking spaces listed.</p>
                                        ) : (
                                            recent_slots.map((slot) => (
                                                <div key={slot.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                                                    <div className="space-y-1">
                                                        <p className="font-semibold text-foreground">{slot.name}</p>
                                                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                            <MapPin className="h-3 w-3" /> {slot.city} • Owner: {slot.owner?.name}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-medium text-xs">${Number(slot.hourly_rate).toFixed(2)}/hr</p>
                                                        <p className="text-[11px] text-muted-foreground">{slot.available_spots}/{slot.total_spots} spots</p>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </>
                )}

                {/* 2. OWNER DASHBOARD */}
                {role === 'owner' && (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            <StatCard title="My Parking Spaces" value={stats.my_slots_count ?? 0} icon={ParkingSquare} color="text-primary" />
                            <StatCard title="Total Capacity" value={stats.total_spots ?? 0} icon={Building2} color="text-blue-500" />
                            <StatCard title="Currently Available" value={stats.available_spots ?? 0} icon={CheckCircle2} color="text-emerald-500" />
                            <StatCard title="Bookings Received" value={stats.total_bookings ?? 0} icon={CalendarCheck} color="text-amber-500" />
                            <StatCard
                                title="My Total Earnings"
                                value={`$${Number(stats.total_earnings ?? 0).toFixed(2)}`}
                                icon={DollarSign}
                                color="text-emerald-600"
                            />
                        </div>

                        <div className="grid gap-6 lg:grid-cols-2">
                            {/* My Spaces Overview */}
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-base font-semibold">My Parking Spaces</CardTitle>
                                        <CardDescription>Live status and rates</CardDescription>
                                    </div>
                                    <Link href="/slots" className="text-xs text-primary hover:underline flex items-center gap-1">
                                        Manage All <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {my_slots.length === 0 ? (
                                            <div className="text-center py-6">
                                                <p className="text-sm text-muted-foreground mb-3">You have not created any parking spaces yet.</p>
                                                <Link href="/slots">
                                                    <Button size="sm">Create First Space</Button>
                                                </Link>
                                            </div>
                                        ) : (
                                            my_slots.map((slot) => (
                                                <div key={slot.id} className="rounded-lg border p-4 space-y-2">
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <h4 className="font-semibold text-foreground">{slot.name}</h4>
                                                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                                                <MapPin className="h-3 w-3" /> {slot.address}, {slot.city}
                                                            </p>
                                                        </div>
                                                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${slot.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-neutral-100 text-neutral-800'
                                                            }`}>
                                                            {slot.is_active ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </div>

                                                    <div className="grid grid-cols-3 gap-2 pt-2 border-t text-xs">
                                                        <div>
                                                            <span className="text-muted-foreground">Hourly:</span> <span className="font-medium">${Number(slot.hourly_rate).toFixed(2)}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-muted-foreground">Daily:</span> <span className="font-medium">${Number(slot.daily_rate).toFixed(2)}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-muted-foreground">Monthly:</span> <span className="font-medium">${Number(slot.monthly_rate).toFixed(2)}</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                                                        <span>Available: <strong className="text-foreground">{slot.available_spots}</strong> of {slot.total_spots}</span>
                                                        <span>{slot.bookings_count ?? 0} Total Bookings</span>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Recent Bookings by Drivers */}
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-base font-semibold">Recent Customer Bookings</CardTitle>
                                        <CardDescription>Drivers who booked your parking spots</CardDescription>
                                    </div>
                                    <Link href="/bookings" className="text-xs text-primary hover:underline flex items-center gap-1">
                                        View All <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {recent_bookings.length === 0 ? (
                                            <p className="text-sm text-muted-foreground py-6 text-center">No bookings on your spaces yet.</p>
                                        ) : (
                                            recent_bookings.map((booking) => (
                                                <div key={booking.id} className="rounded-lg border p-3 text-sm space-y-1">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-semibold text-foreground">{booking.booking_number}</span>
                                                        <span className="font-semibold text-emerald-600">${Number(booking.total_price).toFixed(2)}</span>
                                                    </div>
                                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                        <span>Driver: <strong className="text-foreground">{booking.user?.name}</strong> ({booking.vehicle_number})</span>
                                                        <span className="capitalize">{booking.booking_type} ({booking.duration} {booking.booking_type === 'hourly' ? 'hrs' : booking.booking_type === 'daily' ? 'days' : 'mo'})</span>
                                                    </div>
                                                    <p className="text-[11px] text-muted-foreground">
                                                        Location: {booking.parking_slot?.name}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </>
                )}

                {/* 3. USER / DRIVER DASHBOARD */}
                {role === 'user' && (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {/* <StatCard title="Active Reservations" value={stats.active_bookings ?? 0} icon={Car} color="text-emerald-500" /> */}
                            <StatCard title="Total Bookings Made" value={stats.total_bookings ?? 0} icon={CalendarCheck} color="text-blue-500" />
                            <StatCard
                                title="Total Spent"
                                value={`$${Number(stats.total_spent ?? 0).toFixed(2)}`}
                                icon={CircleDollarSign}
                                color="text-purple-500"
                            />
                            <StatCard
                                title="Spaces Available Now"
                                value={stats.available_slots_count ?? 0}
                                icon={Compass}
                                color="text-amber-500"
                            />
                        </div>

                        <div className="grid gap-6 lg:grid-cols-2">
                            {/* Available Parking Spaces Preview */}
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-base font-semibold">Available Parking Spaces</CardTitle>
                                        <CardDescription>Instant booking with dummy payment</CardDescription>
                                    </div>
                                    <Link href="/slots/browse" className="text-xs text-primary hover:underline flex items-center gap-1">
                                        Browse All <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {available_slots.length === 0 ? (
                                            <p className="text-sm text-muted-foreground py-6 text-center">No parking spaces available right now.</p>
                                        ) : (
                                            available_slots.map((slot) => (
                                                <div key={slot.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                                                    <div className="space-y-1">
                                                        <h4 className="font-semibold text-foreground">{slot.name}</h4>
                                                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                            <MapPin className="h-3 w-3 text-rose-500" /> {slot.city} • {slot.address}
                                                        </p>
                                                        <div className="flex gap-2 text-xs pt-1">
                                                            <span className="font-semibold text-primary">${Number(slot.hourly_rate).toFixed(2)}/hr</span>
                                                            <span className="text-muted-foreground">|</span>
                                                            <span className="text-muted-foreground">${Number(slot.daily_rate).toFixed(2)}/day</span>
                                                        </div>
                                                    </div>
                                                    <Link href="/slots/browse">
                                                        <Button size="sm" variant="default" className="w-full sm:w-auto">
                                                            Book Spot
                                                        </Button>
                                                    </Link>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* My Recent Bookings */}
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-base font-semibold">My Bookings History</CardTitle>
                                        <CardDescription>Your parking passes and receipts</CardDescription>
                                    </div>
                                    <Link href="/bookings" className="text-xs text-primary hover:underline flex items-center gap-1">
                                        View All <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {my_bookings.length === 0 ? (
                                            <div className="text-center py-6">
                                                <p className="text-sm text-muted-foreground mb-3">You have no parking bookings yet.</p>
                                                <Link href="/slots/browse">
                                                    <Button size="sm">Find & Book a Spot</Button>
                                                </Link>
                                            </div>
                                        ) : (
                                            my_bookings.map((booking) => (
                                                <div key={booking.id} className="rounded-lg border p-3 text-sm space-y-1.5">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-bold text-foreground">{booking.booking_number}</span>
                                                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-neutral-100 text-neutral-800'
                                                                }`}>
                                                                {booking.status}
                                                            </span>
                                                        </div>
                                                        <span className="font-bold text-emerald-600">${Number(booking.total_price).toFixed(2)}</span>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        {booking.parking_slot?.name} ({booking.parking_slot?.city})
                                                    </p>
                                                    <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-1">
                                                        <span>Vehicle: <strong className="text-foreground">{booking.vehicle_number}</strong></span>
                                                        <span className="capitalize">{booking.booking_type} ({booking.duration} units)</span>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}

function StatCard({
    title,
    value,
    icon: Icon,
    color = 'text-primary',
}: {
    title: string;
    value: string | number;
    icon: React.ComponentType<{ className?: string }>;
    color?: string;
}) {
    return (
        <Card className="shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">{title}</CardTitle>
                <Icon className={`h-4 w-4 ${color}`} />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold tracking-tight text-foreground">{value}</div>
            </CardContent>
        </Card>
    );
}
