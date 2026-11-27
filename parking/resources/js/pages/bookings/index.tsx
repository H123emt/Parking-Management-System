import AppLayout from '@/layouts/app-layout';
import { type Booking, type BreadcrumbItem, type PaginatedData } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    CalendarCheck,
    Car,
    CheckCircle2,
    Clock,
    DollarSign,
    Filter,
    MapPin,
    ParkingSquare,
    Search,
    User,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface BookingsIndexProps {
    bookings: PaginatedData<Booking>;
    filters: { status?: string; search?: string };
    role: 'admin' | 'owner' | 'user';
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Bookings', href: '/bookings' },
];

export default function BookingsIndex({ bookings, filters, role }: BookingsIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    const handleFilterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/bookings',
            {
                search: search || undefined,
                status: statusFilter || undefined,
            },
            { preserveState: true }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('');
        router.get('/bookings');
    };

    const cancelBooking = (booking: Booking) => {
        if (confirm(`Are you sure you want to cancel booking #${booking.booking_number}? The parking slot spot will be restored.`)) {
            router.patch(route('bookings.cancel', booking.id), {}, { preserveScroll: true });
        }
    };

    const formatDateTime = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return dateString;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Parking Bookings - ParkingApp" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                            {role === 'owner' ? 'Received Space Bookings' : role === 'admin' ? 'All Platform Bookings' : 'My Parking Reservations'}
                        </h1>

                    </div>

                    {role === 'user' && (
                        <Link href="/slots/browse">
                            <Button className="gap-2">
                                <ParkingSquare className="h-4 w-4" /> Book New Parking
                            </Button>
                        </Link>
                    )}
                </div>

                {/* Filter & Search Bar */}
                <form onSubmit={handleFilterSubmit} className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-xs">
                    <div className="relative min-w-[220px] flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by ticket , customer name, or location..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <div className="w-full sm:w-auto">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-hidden"
                        >
                            <option value="">All Statuses</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    <Button type="submit" variant="default" className="gap-1.5">
                        <Filter className="h-4 w-4" /> Filter
                    </Button>

                    {(filters.search || filters.status) && (
                        <Button type="button" variant="ghost" onClick={clearFilters} className="text-xs">
                            Reset
                        </Button>
                    )}
                </form>

                {/* Bookings Table / Cards */}
                {bookings.data.length === 0 ? (
                    <Card className="p-12 text-center">
                        <CalendarCheck className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                        <h3 className="text-lg font-semibold">No Bookings Found</h3>
                        <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                            {filters.search || filters.status
                                ? 'No bookings match your current search or status filter.'
                                : role === 'owner'
                                    ? 'No drivers have booked your spaces yet. Make sure your spaces are set to Active.'
                                    : 'You have not made any parking reservations yet.'}
                        </p>
                        {role === 'user' && !filters.search && (
                            <Link href="/slots/browse" className="inline-block mt-4">
                                <Button>Find a Parking Space</Button>
                            </Link>
                        )}
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {bookings.data.map((booking) => (
                            <Card key={booking.id} className="overflow-hidden shadow-xs hover:border-primary/40 transition-colors">
                                <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    {/* Left Details */}
                                    <div className="space-y-2 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-base font-bold text-foreground bg-muted px-2.5 py-0.5 rounded-md">
                                                {booking.booking_number}
                                            </span>
                                            <span
                                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${booking.status === 'confirmed'
                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                    : booking.status === 'completed'
                                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                                    }`}
                                            >
                                                {booking.status === 'confirmed' && <CheckCircle2 className="h-3 w-3" />}
                                                {booking.status === 'cancelled' && <XCircle className="h-3 w-3" />}
                                                {booking.status}
                                            </span>
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                                                Paid (${Number(booking.total_price).toFixed(2)})
                                            </span>
                                        </div>

                                        {/* Parking Slot & Address */}
                                        <div className="space-y-0.5">
                                            <h4 className="font-semibold text-foreground text-base">
                                                {booking.parking_slot?.name}
                                            </h4>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                                                <span>{booking.parking_slot?.address}, {booking.parking_slot?.city}</span>
                                                {booking.parking_slot?.location_details && (
                                                    <span className="text-foreground font-medium">({booking.parking_slot.location_details})</span>
                                                )}
                                            </p>
                                        </div>

                                        {/* Timing and Vehicle Information */}
                                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1 border-t">
                                            <div className="flex items-center gap-1">
                                                <Car className="h-3.5 w-3.5 text-primary" />
                                                <span>Vehicle: <strong className="text-foreground">{booking.vehicle_number}</strong> ({booking.vehicle_type})</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Clock className="h-3.5 w-3.5 text-primary" />
                                                <span>Duration: <strong className="text-foreground capitalize">{booking.duration} {booking.booking_type === 'hourly' ? 'Hours' : booking.booking_type === 'daily' ? 'Days' : 'Months'}</strong></span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5 text-primary" />
                                                <span>Start: {formatDateTime(booking.start_time)}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5 text-primary" />
                                                <span>End: {formatDateTime(booking.end_time)}</span>
                                            </div>
                                        </div>

                                        {/* Driver or Owner Info */}
                                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                            {role !== 'user' && booking.user && (
                                                <div className="flex items-center gap-1">
                                                    <User className="h-3.5 w-3.5 text-amber-500" />
                                                    <span>Driver: <strong className="text-foreground">{booking.user.name}</strong> ({booking.user.email} {booking.user.phone ? `• ${booking.user.phone}` : ''})</span>
                                                </div>
                                            )}
                                            {role === 'user' && booking.parking_slot?.owner && (
                                                <div className="flex items-center gap-1">
                                                    <User className="h-3.5 w-3.5 text-amber-500" />
                                                    <span>Host: <strong className="text-foreground">{booking.parking_slot.owner.name}</strong> {booking.parking_slot.owner.phone ? `(${booking.parking_slot.owner.phone})` : ''}</span>
                                                </div>
                                            )}
                                            {booking.notes && (
                                                <p className="text-xs italic text-muted-foreground">
                                                    Note: "{booking.notes}"
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Price & Actions */}
                                    <div className="flex md:flex-col items-center md:items-end justify-between gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0">
                                        <div className="text-left md:text-right">
                                            <p className="text-xs text-muted-foreground">Total Paid</p>
                                            <p className="text-2xl font-black text-emerald-600">
                                                ${Number(booking.total_price).toFixed(2)}
                                            </p>
                                        </div>

                                        {booking.status === 'confirmed' && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950"
                                                onClick={() => cancelBooking(booking)}
                                            >
                                                Cancel Reservation
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {bookings.links && bookings.links.length > 3 && (
                    <div className="flex justify-center gap-1 mt-4">
                        {bookings.links.map((link, idx) => (
                            <Button
                                key={idx}
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                disabled={!link.url}
                                onClick={() => link.url && router.get(link.url)}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

