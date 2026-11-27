import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PaginatedData, type ParkingSlot } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Calendar,
    Car,
    CheckCircle2,
    Clock,
    CreditCard,
    DollarSign,
    Filter,
    Info,
    MapPin,
    ParkingSquare,
    Search,
    ShieldCheck,
    Sparkles,
    User,
    X,
} from 'lucide-react';
import { FormEventHandler, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';

interface BrowseSlotsProps {
    slots: PaginatedData<ParkingSlot>;
    cities: string[];
    filters: { search?: string; city?: string; vehicle_type?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Find Parking', href: '/slots/browse' },
];

interface BookingFormData {
    parking_slot_id: number;
    booking_type: 'hourly' | 'daily' | 'monthly';
    start_time: string;
    duration: number;
    vehicle_number: string;
    vehicle_type: string;
    notes: string;
}

export default function BrowseSlots({ slots, cities, filters }: BrowseSlotsProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCity, setSelectedCity] = useState(filters.city || '');
    const [vehicleTypeFilter, setVehicleTypeFilter] = useState(filters.vehicle_type || '');

    // Booking Modal State
    const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

    // Initial default start time: current local ISO formatted for datetime-local
    const getInitialStartTime = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 16);
    };

    const { data, setData, post, processing, errors, reset } = useForm<BookingFormData>({
        parking_slot_id: 0,
        booking_type: 'hourly',
        start_time: getInitialStartTime(),
        duration: 2,
        vehicle_number: '',
        vehicle_type: 'Car',
        notes: '',
    });

    const handleFilterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/slots/browse',
            {
                search: search || undefined,
                city: selectedCity || undefined,
                vehicle_type: vehicleTypeFilter || undefined,
            },
            { preserveState: true }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setSelectedCity('');
        setVehicleTypeFilter('');
        router.get('/slots/browse');
    };

    const openBookingModal = (slot: ParkingSlot) => {
        setSelectedSlot(slot);
        setData({
            parking_slot_id: slot.id,
            booking_type: 'hourly',
            start_time: getInitialStartTime(),
            duration: 2,
            vehicle_number: '',
            vehicle_type: 'Car',
            notes: '',
        });
        setIsBookingModalOpen(true);
    };

    // Calculate live price
    const calculatedPrice = useMemo(() => {
        if (!selectedSlot) return 0;
        const dur = Math.max(1, Number(data.duration) || 1);
        if (data.booking_type === 'hourly') {
            return dur * Number(selectedSlot.hourly_rate);
        } else if (data.booking_type === 'daily') {
            return dur * Number(selectedSlot.daily_rate);
        } else {
            return dur * Number(selectedSlot.monthly_rate);
        }
    }, [selectedSlot, data.booking_type, data.duration]);

    const submitBooking: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('bookings.store'), {
            onSuccess: () => {
                setIsBookingModalOpen(false);
                reset();
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Find & Book Parking - ParkingApp" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                        Find & Reserve Parking Spaces
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Choose your spot, select hourly/daily/monthly duration, and complete dummy checkout instantly.
                    </p>
                </div>

                {/* Filter & Search Bar */}
                <form
                    onSubmit={handleFilterSubmit}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-xs"
                >
                    <div className="relative min-w-[220px] flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name, address, or landmark..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <div className="w-full sm:w-auto">
                        <select
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                            className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-hidden"
                        >
                            <option value="">All Cities</option>
                            {cities.map((city) => (
                                <option key={city} value={city}>
                                    {city}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="w-full sm:w-auto">
                        <select
                            value={vehicleTypeFilter}
                            onChange={(e) => setVehicleTypeFilter(e.target.value)}
                            className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-hidden"
                        >
                            <option value="">All Vehicles</option>
                            <option value="Car">Car</option>
                            <option value="Bike">Bike / Motorcycle</option>
                            <option value="SUV">SUV</option>
                            <option value="Truck">Truck</option>
                        </select>
                    </div>

                    <Button type="submit" variant="default" className="gap-1.5">
                        <Filter className="h-4 w-4" /> Filter
                    </Button>

                    {(filters.search || filters.city || filters.vehicle_type) && (
                        <Button type="button" variant="ghost" onClick={clearFilters} className="text-xs">
                            Reset
                        </Button>
                    )}
                </form>

                {/* Slots Grid */}
                {slots.data.length === 0 ? (
                    <Card className="p-12 text-center">
                        <ParkingSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                        <h3 className="text-lg font-semibold">No Parking Spaces Found</h3>
                        <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                            No spaces match your selected filters. Try broadening your search or resetting filters.
                        </p>
                        <Button variant="outline" onClick={clearFilters} className="mt-4">
                            Show All Spaces
                        </Button>
                    </Card>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {slots.data.map((slot) => (
                            <Card
                                key={slot.id}
                                className="flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                            >
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <CardTitle className="text-lg font-bold leading-tight line-clamp-1">
                                                {slot.name}
                                            </CardTitle>
                                            <CardDescription className="flex items-center gap-1 text-xs mt-1">
                                                <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                                                <span className="truncate">{slot.address}, {slot.city}</span>
                                            </CardDescription>
                                        </div>
                                        <span
                                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${
                                                slot.available_spots > 0
                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                            }`}
                                        >
                                            {slot.available_spots > 0 ? (
                                                <>
                                                    <CheckCircle2 className="h-3 w-3" />
                                                    {slot.available_spots} Available
                                                </>
                                            ) : (
                                                'Sold Out'
                                            )}
                                        </span>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-4 text-sm pb-4">
                                    {slot.description && (
                                        <p className="text-xs text-muted-foreground line-clamp-2">{slot.description}</p>
                                    )}

                                    {slot.location_details && (
                                        <div className="rounded-md bg-muted/40 p-2 text-xs text-muted-foreground flex items-center gap-1.5">
                                            <Info className="h-3.5 w-3.5 text-primary shrink-0" />
                                            <span className="truncate">{slot.location_details}</span>
                                        </div>
                                    )}

                                    {/* Pricing Tariffs Table */}
                                    <div className="rounded-lg border border-border/80 bg-muted/20 p-2.5 grid grid-cols-3 gap-1 text-center text-xs">
                                        <div className="rounded p-1 bg-background/80 shadow-2xs">
                                            <p className="text-[10px] text-muted-foreground uppercase font-bold">Hourly</p>
                                            <p className="text-sm font-bold text-primary">${Number(slot.hourly_rate).toFixed(2)}</p>
                                        </div>
                                        <div className="rounded p-1 bg-background/80 shadow-2xs">
                                            <p className="text-[10px] text-muted-foreground uppercase font-bold">Daily</p>
                                            <p className="text-sm font-bold text-foreground">${Number(slot.daily_rate).toFixed(2)}</p>
                                        </div>
                                        <div className="rounded p-1 bg-background/80 shadow-2xs">
                                            <p className="text-[10px] text-muted-foreground uppercase font-bold">Monthly</p>
                                            <p className="text-sm font-bold text-foreground">${Number(slot.monthly_rate).toFixed(2)}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span>Supported: <strong className="text-foreground">{slot.vehicle_types}</strong></span>
                                        {slot.owner && <span>Host: {slot.owner.name}</span>}
                                    </div>

                                    <Button
                                        className="w-full gap-2"
                                        disabled={slot.available_spots <= 0}
                                        onClick={() => openBookingModal(slot)}
                                    >
                                        <Sparkles className="h-4 w-4" />
                                        {slot.available_spots > 0 ? 'Book This Space' : 'Full / Unavailable'}
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {slots.links && slots.links.length > 3 && (
                    <div className="flex justify-center gap-1 mt-4">
                        {slots.links.map((link, idx) => (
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

            {/* ONE-CLICK BOOKING & DUMMY PAYMENT MODAL */}
            {isBookingModalOpen && selectedSlot && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto">
                    <div className="relative w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-2xl my-8">
                        {/* Header */}
                        <div className="flex items-start justify-between border-b pb-4">
                            <div>
                                <h3 className="text-lg font-bold text-foreground">
                                    Reserve Parking Space
                                </h3>
                                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                    <MapPin className="h-3 w-3 text-rose-500" />
                                    {selectedSlot.name} — {selectedSlot.city}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsBookingModalOpen(false)}
                                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={submitBooking} className="mt-4 space-y-4">
                            {/* Booking Type Selection */}
                            <div className="grid gap-1.5">
                                <Label className="text-xs font-semibold">Booking Duration Type</Label>
                                <div className="grid grid-cols-3 gap-2">
                                    {(['hourly', 'daily', 'monthly'] as const).map((type) => {
                                        const rate =
                                            type === 'hourly'
                                                ? selectedSlot.hourly_rate
                                                : type === 'daily'
                                                ? selectedSlot.daily_rate
                                                : selectedSlot.monthly_rate;
                                        return (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() => setData('booking_type', type)}
                                                className={`flex flex-col items-center rounded-lg border p-2 text-center transition-all ${
                                                    data.booking_type === type
                                                        ? 'border-primary bg-primary/10 text-primary font-bold ring-2 ring-primary/20'
                                                        : 'border-border text-muted-foreground hover:bg-muted/50'
                                                }`}
                                            >
                                                <span className="text-xs capitalize font-semibold">{type}</span>
                                                <span className="text-sm font-bold mt-0.5">${Number(rate).toFixed(2)}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Duration & Start Time */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="start_time" className="text-xs">
                                        Start Date & Time
                                    </Label>
                                    <Input
                                        id="start_time"
                                        type="datetime-local"
                                        required
                                        value={data.start_time}
                                        onChange={(e) => setData('start_time', e.target.value)}
                                    />
                                    <InputError message={errors.start_time} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="duration" className="text-xs">
                                        Duration ({data.booking_type === 'hourly' ? 'Hours' : data.booking_type === 'daily' ? 'Days' : 'Months'})
                                    </Label>
                                    <Input
                                        id="duration"
                                        type="number"
                                        min="1"
                                        max={data.booking_type === 'hourly' ? 72 : data.booking_type === 'daily' ? 60 : 24}
                                        required
                                        value={data.duration}
                                        onChange={(e) => setData('duration', Math.max(1, parseInt(e.target.value) || 1))}
                                    />
                                    <InputError message={errors.duration} />
                                </div>
                            </div>

                            {/* Vehicle Details */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="vehicle_number" className="text-xs">
                                        Vehicle License Plate Number
                                    </Label>
                                    <Input
                                        id="vehicle_number"
                                        required
                                        placeholder="e.g. ABC-1234"
                                        value={data.vehicle_number}
                                        onChange={(e) => setData('vehicle_number', e.target.value.toUpperCase())}
                                    />
                                    <InputError message={errors.vehicle_number} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="vehicle_type" className="text-xs">
                                        Vehicle Type
                                    </Label>
                                    <select
                                        id="vehicle_type"
                                        value={data.vehicle_type}
                                        onChange={(e) => setData('vehicle_type', e.target.value)}
                                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-hidden"
                                    >
                                        <option value="Car">Car / Sedan</option>
                                        <option value="SUV">SUV / Jeep</option>
                                        <option value="Bike">Motorcycle / Bike</option>
                                        <option value="Van">Van / Truck</option>
                                    </select>
                                    <InputError message={errors.vehicle_type} />
                                </div>
                            </div>

                            {/* Notes */}
                            <div className="grid gap-1.5">
                                <Label htmlFor="notes" className="text-xs">Special Notes / Arrival instructions (Optional)</Label>
                                <Input
                                    id="notes"
                                    placeholder="e.g. Red sedan, arriving at 2:30 PM"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                />
                            </div>

                            {/* DUMMY PAYMENT PRICE BREAKDOWN BOX */}
                            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-2">
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span>Rate:</span>
                                    <span>
                                        ${Number(
                                            data.booking_type === 'hourly'
                                                ? selectedSlot.hourly_rate
                                                : data.booking_type === 'daily'
                                                ? selectedSlot.daily_rate
                                                : selectedSlot.monthly_rate
                                        ).toFixed(2)} / {data.booking_type === 'hourly' ? 'hr' : data.booking_type === 'daily' ? 'day' : 'month'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span>Duration:</span>
                                    <span>
                                        {data.duration} {data.booking_type === 'hourly' ? 'hours' : data.booking_type === 'daily' ? 'days' : 'months'}
                                    </span>
                                </div>
                                <div className="border-t border-primary/20 pt-2 flex items-center justify-between font-bold">
                                    <span className="text-sm text-foreground">Total Price (Dummy Checkout):</span>
                                    <span className="text-xl text-primary font-extrabold">${calculatedPrice.toFixed(2)}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground pt-1">
                                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                                    <span>Instant confirmation with test dummy payment. No real credit card charged.</span>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="flex items-center justify-end gap-3 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsBookingModalOpen(false)}
                                    disabled={processing}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" size="lg" disabled={processing} className="gap-2 font-bold">
                                    <CreditCard className="h-4 w-4" />
                                    {processing ? 'Processing...' : `Pay $${calculatedPrice.toFixed(2)} & Confirm`}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

