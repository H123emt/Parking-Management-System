import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PaginatedData, type User } from '@/types';
import { Head, router } from '@inertiajs/react';
import {
    Building2,
    CalendarCheck,
    Car,
    Filter,
    ParkingSquare,
    Search,
    Shield,
    Trash2,
    UserCheck,
    Users as UsersIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface AdminUsersProps {
    users: PaginatedData<User>;
    filters: { role?: string; search?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Admin', href: '/admin/users' },
    { title: 'Users', href: '/admin/users' },
];

export default function AdminUsers({ users, filters }: AdminUsersProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [roleFilter, setRoleFilter] = useState(filters.role || '');

    const handleFilterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/users',
            {
                search: search || undefined,
                role: roleFilter || undefined,
            },
            { preserveState: true }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setRoleFilter('');
        router.get('/admin/users');
    };

    const updateUserRole = (user: User, newRole: string) => {
        if (confirm(`Change role of ${user.name} to "${newRole.toUpperCase()}"?`)) {
            router.patch(route('admin.users.role', user.id), { role: newRole }, { preserveScroll: true });
        }
    };

    const deleteUser = (user: User) => {
        if (confirm(`Are you sure you want to permanently delete user "${user.name}"? All associated parking spots and bookings will be removed.`)) {
            router.delete(route('admin.users.delete', user.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Management - Admin Portal" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                        Platform Users & Roles
                    </h1>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Manage all registered drivers, parking space owners, and system administrators.
                    </p>
                </div>

                {/* Filter and Search Bar */}
                <form
                    onSubmit={handleFilterSubmit}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-xs"
                >
                    <div className="relative min-w-[220px] flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name, email, or phone number..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    <div className="w-full sm:w-auto">
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-hidden"
                        >
                            <option value="">All Roles</option>
                            <option value="admin">Admin</option>
                            <option value="owner">Parking Space Owner</option>
                            <option value="user">User / Driver</option>
                        </select>
                    </div>

                    <Button type="submit" variant="default" className="gap-1.5">
                        <Filter className="h-4 w-4" /> Filter
                    </Button>

                    {(filters.search || filters.role) && (
                        <Button type="button" variant="ghost" onClick={clearFilters} className="text-xs">
                            Reset
                        </Button>
                    )}
                </form>

                {/* Users Table */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold">Registered Accounts ({users.total})</CardTitle>
                        <CardDescription>Full listing with role assignment and platform activity</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground border-y">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">User</th>
                                    <th className="px-4 py-3 font-semibold">Role</th>
                                    <th className="px-4 py-3 font-semibold">Phone</th>
                                    <th className="px-4 py-3 font-semibold">Spaces Listed</th>
                                    <th className="px-4 py-3 font-semibold">Bookings</th>
                                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {users.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                                            No users match your criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    users.data.map((user) => (
                                        <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-4 py-3 font-medium">
                                                <div className="font-semibold text-foreground">{user.name}</div>
                                                <div className="text-xs text-muted-foreground">{user.email}</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                                                        user.role === 'admin'
                                                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                                            : user.role === 'owner'
                                                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                                            : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                                    }`}
                                                >
                                                    {user.role === 'admin' && <Shield className="h-3 w-3" />}
                                                    {user.role === 'owner' && <Building2 className="h-3 w-3" />}
                                                    {user.role === 'user' && <Car className="h-3 w-3" />}
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {user.phone || '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-semibold">
                                                {user.parking_slots_count ?? 0}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-semibold">
                                                {user.bookings_count ?? 0}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <select
                                                        value={user.role}
                                                        onChange={(e) => updateUserRole(user, e.target.value)}
                                                        className="h-8 rounded-md border border-input bg-transparent px-2 text-xs shadow-xs focus:outline-hidden"
                                                    >
                                                        <option value="user">Driver</option>
                                                        <option value="owner">Owner</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-8 w-8 p-0 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                                                        onClick={() => deleteUser(user)}
                                                        title="Delete user"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>

                {/* Pagination */}
                {users.links && users.links.length > 3 && (
                    <div className="flex justify-center gap-1 mt-4">
                        {users.links.map((link, idx) => (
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

