import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PaginatedData, type ParkingSlot } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Building2,
    CalendarCheck,
    CheckCircle2,
    Edit2,
    MapPin,
    ParkingSquare,
    Plus,
    Search,
    Trash2,
    X,
    XCircle,
} from 'lucide-react';
import { FormEventHandler, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';

interface SlotsIndexProps {
    slots: PaginatedData<ParkingSlot>;
    filters: { search?: string };
    canManage: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Parking Slots', href: '/slots' },
];

interface SlotFormData {
    name: string;
    description: string;
    address: string;
    city: string;
    location_details: string;
    hourly_rate: string | number;
    daily_rate: string | number;
    monthly_rate: string | number;
    total_spots: string | number;
    available_spots: string | number;
    vehicle_types: string;
    is_active: boolean;
}

export default function SlotsIndex({ slots, filters, canManage }: SlotsIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSlot, setEditingSlot] = useState<ParkingSlot | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm<SlotFormData>({
        name: '',
        description: '',
        address: '',
        city: '',
        location_details: '',
        hourly_rate: '',
        daily_rate: '',
        monthly_rate: '',
        total_spots: '',
        available_spots: '',
        vehicle_types: 'Car, Bike, SUV',
        is_active: true,
    });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/slots', { search }, { preserveState: true });
    };

    const openCreateModal = () => {
        setEditingSlot(null);
        reset();
        clearErrors();
        setData({
            name: '',
            description: '',
            address: '',
            city: '',
            location_details: '',
            hourly_rate: '5.00',
            daily_rate: '30.00',
            monthly_rate: '300.00',
            total_spots: '10',
            available_spots: '10',
            vehicle_types: 'Car, Bike, SUV',
            is_active: true,
        });
        setIsModalOpen(true);
    };

    const openEditModal = (slot: ParkingSlot) => {
        setEditingSlot(slot);
        clearErrors();
        setData({
            name: slot.name,
            description: slot.description || '',
            address: slot.address,
            city: slot.city,
            location_details: slot.location_details || '',
            hourly_rate: slot.hourly_rate,
            daily_rate: slot.daily_rate,
            monthly_rate: slot.monthly_rate,
            total_spots: slot.total_spots,
            available_spots: slot.available_spots,
            vehicle_types: slot.vehicle_types,
            is_active: slot.is_active,
        });
        setIsModalOpen(true);
    };

    const submitForm: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingSlot) {
            put(route('slots.update', editingSlot.id), {
                onSuccess: () => {
                    setIsModalOpen(false);
                    reset();
                },
            });
        } else {
            post(route('slots.store'), {
                onSuccess: () => {
                    setIsModalOpen(false);
                    reset();
                },
            });
        }
    };

    const toggleSlotStatus = (slot: ParkingSlot) => {
        router.patch(route('slots.toggle', slot.id), {}, { preserveScroll: true });
    };

    const deleteSlot = (slot: ParkingSlot) => {
        if (confirm(`Are you sure you want to delete "${slot.name}"? This cannot be undone.`)) {
            router.delete(route('slots.destroy', slot.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Parking Spaces - ParkingApp" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                            Parking Spaces
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Configure your parking locations, hourly/daily/monthly rates, and real-time availability.
                        </p>
                    </div>

                    {canManage && (
                        <Button onClick={openCreateModal} className="gap-2 self-start sm:self-auto">
                            <Plus className="h-4 w-4" />
                            Add Parking Space
                        </Button>
                    )}
                </div>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by space name, city, address..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <Button type="submit" variant="secondary">
                        Search
                    </Button>
                </form>

                {/* Slots Grid */}
                {slots.data.length === 0 ? (
                    <Card className="p-12 text-center">
                        <ParkingSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                        <h3 className="text-lg font-semibold">No Parking Spaces Found</h3>
                        <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                            {filters.search
                                ? 'No spaces match your search criteria. Try a different keyword.'
                                : 'Get started by listing your first parking lot or garage space.'}
                        </p>
                        {canManage && !filters.search && (
                            <Button onClick={openCreateModal} className="mt-4 gap-2">
                                <Plus className="h-4 w-4" /> Create Space
                            </Button>
                        )}
                    </Card>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {slots.data.map((slot) => (
                            <Card key={slot.id} className="flex flex-col justify-between overflow-hidden shadow-xs hover:border-primary/50 transition-colors">
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <CardTitle className="text-lg font-bold leading-tight line-clamp-1">{slot.name}</CardTitle>
                                        <button
                                            type="button"
                                            onClick={() => toggleSlotStatus(slot)}
                                            title="Click to toggle availability"
                                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${slot.is_active
                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                : 'bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-300'
                                                }`}
                                        >
                                            {slot.is_active ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                                            {slot.is_active ? 'Active' : 'Disabled'}
                                        </button>
                                    </div>
                                    <CardDescription className="flex items-center gap-1 text-xs">
                                        <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                                        <span className="truncate">{slot.address}, {slot.city}</span>
                                    </CardDescription>
                                </CardHeader>

                                <CardContent className="space-y-4 text-sm pb-4">
                                    {slot.description && (
                                        <p className="text-xs text-muted-foreground line-clamp-2">{slot.description}</p>
                                    )}

                                    {/* Pricing Box */}
                                    <div className="rounded-lg bg-muted/50 p-3 grid grid-cols-3 gap-2 text-center text-xs">
                                        <div>
                                            <p className="text-muted-foreground text-[10px] uppercase font-bold">Hourly</p>
                                            <p className="text-sm font-bold text-foreground">${Number(slot.hourly_rate).toFixed(2)}</p>
                                        </div>
                                        <div className="border-x border-border">
                                            <p className="text-muted-foreground text-[10px] uppercase font-bold">Daily</p>
                                            <p className="text-sm font-bold text-foreground">${Number(slot.daily_rate).toFixed(2)}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground text-[10px] uppercase font-bold">Monthly</p>
                                            <p className="text-sm font-bold text-foreground">${Number(slot.monthly_rate).toFixed(2)}</p>
                                        </div>
                                    </div>

                                    {/* Availability Details */}
                                    <div className="space-y-1.5 text-xs">
                                        <div className="flex justify-between text-muted-foreground">
                                            <span>Available Spots:</span>
                                            <strong className="text-foreground">{slot.available_spots} / {slot.total_spots}</strong>
                                        </div>
                                        {/* Progress Bar */}
                                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all ${slot.available_spots > 0 ? 'bg-primary' : 'bg-rose-500'
                                                    }`}
                                                style={{ width: `${Math.min(100, Math.max(0, (slot.available_spots / slot.total_spots) * 100))}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-[11px] text-muted-foreground pt-1">
                                            <span>Vehicles: {slot.vehicle_types}</span>
                                            <span>{slot.bookings_count ?? 0} Bookings</span>
                                        </div>
                                        {slot.owner && (
                                            <div className="text-[11px] text-muted-foreground">
                                                Owner: <strong className="text-foreground">{slot.owner.name}</strong> ({slot.owner.email})
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    {canManage && (
                                        <div className="flex items-center gap-2 pt-2 border-t">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="flex-1 gap-1.5"
                                                onClick={() => openEditModal(slot)}
                                            >
                                                <Edit2 className="h-3.5 w-3.5" /> Edit
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                className="gap-1.5"
                                                onClick={() => deleteSlot(slot)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    )}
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

            {/* CREATE / EDIT MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto">
                    <div className="relative w-full max-w-xl rounded-xl border border-border bg-card p-6 shadow-xl my-8">
                        <div className="flex items-center justify-between border-b pb-4">
                            <div>
                                <h3 className="text-lg font-bold text-foreground">
                                    {editingSlot ? 'Edit Parking Space' : 'Add New Parking Space'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={submitForm} className="mt-4 space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Parking Space Name</Label>
                                <Input
                                    id="name"
                                    required
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="grid gap-2">
                                    <Label htmlFor="city">City / Area</Label>
                                    <Input
                                        id="city"
                                        required
                                        value={data.city}
                                        onChange={(e) => setData('city', e.target.value)}
                                    />
                                    <InputError message={errors.city} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="address">Street Address</Label>
                                    <Input
                                        id="address"
                                        required
                                        value={data.address}
                                        onChange={(e) => setData('address', e.target.value)}
                                    />
                                    <InputError message={errors.address} />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="location_details">Location Instructions / Landmarks</Label>
                                <Input
                                    id="location_details"
                                    value={data.location_details}
                                    onChange={(e) => setData('location_details', e.target.value)}
                                />
                                <InputError message={errors.location_details} />
                            </div>

                            {/* Pricing Grid */}
                            <div className="rounded-lg border border-border p-3 space-y-2 bg-muted/20">
                                <Label className="font-semibold text-xs text-foreground uppercase tracking-wider">
                                    Pricing
                                </Label>
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="grid gap-1">
                                        <Label htmlFor="hourly_rate" className="text-xs">Hourly</Label>
                                        <Input
                                            id="hourly_rate"
                                            type="number"
                                            step="0.5"
                                            min="0"
                                            required
                                            value={data.hourly_rate}
                                            onChange={(e) => setData('hourly_rate', e.target.value)}
                                        />
                                        <InputError message={errors.hourly_rate} />
                                    </div>
                                    <div className="grid gap-1">
                                        <Label htmlFor="daily_rate" className="text-xs">Daily</Label>
                                        <Input
                                            id="daily_rate"
                                            type="number"
                                            step="1"
                                            min="0"
                                            required
                                            value={data.daily_rate}
                                            onChange={(e) => setData('daily_rate', e.target.value)}
                                        />
                                        <InputError message={errors.daily_rate} />
                                    </div>
                                    <div className="grid gap-1">
                                        <Label htmlFor="monthly_rate" className="text-xs">Monthly</Label>
                                        <Input
                                            id="monthly_rate"
                                            type="number"
                                            step="5"
                                            min="0"
                                            required
                                            value={data.monthly_rate}
                                            onChange={(e) => setData('monthly_rate', e.target.value)}
                                        />
                                        <InputError message={errors.monthly_rate} />
                                    </div>
                                </div>
                            </div>

                            {/* Capacity & Vehicle Types */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="grid gap-2">
                                    <Label htmlFor="total_spots">Total Spots</Label>
                                    <Input
                                        id="total_spots"
                                        type="number"
                                        min="1"
                                        required
                                        value={data.total_spots}
                                        onChange={(e) => setData('total_spots', e.target.value)}
                                    />
                                    <InputError message={errors.total_spots} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="available_spots">Available Spots</Label>
                                    <Input
                                        id="available_spots"
                                        type="number"
                                        min="0"
                                        required
                                        value={data.available_spots}
                                        onChange={(e) => setData('available_spots', e.target.value)}
                                    />
                                    <InputError message={errors.available_spots} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="vehicle_types">Vehicles</Label>
                                    <Input
                                        id="vehicle_types"
                                        required
                                        value={data.vehicle_types}
                                        onChange={(e) => setData('vehicle_types', e.target.value)}
                                    />
                                    <InputError message={errors.vehicle_types} />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">Space Description (Optional)</Label>
                                <textarea
                                    id="description"
                                    rows={2}
                                    className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                                    placeholder="Features, security, lighting, height.."
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                />
                                <InputError message={errors.description} />
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                <Label htmlFor="is_active" className="cursor-pointer">
                                    Mark as Active and available for bookings
                                </Label>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-4 border-t">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsModalOpen(false)}
                                    disabled={processing}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving...' : editingSlot ? 'Update Space' : 'Create Space'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

