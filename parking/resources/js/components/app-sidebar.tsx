import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    CalendarCheck,
    Compass,
    LayoutGrid,
    ParkingSquare,
    Shield,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const role = auth?.user?.role || 'user';

    let mainNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            url: '/dashboard',
            icon: LayoutGrid,
        },
    ];

    if (role === 'admin') {
        mainNavItems = [
            {
                title: 'Admin Dashboard',
                url: '/dashboard',
                icon: LayoutGrid,
            },
            {
                title: 'User Management',
                url: '/admin/users',
                icon: Users,
            },
            {
                title: 'All Parking Slots',
                url: '/slots',
                icon: ParkingSquare,
            },
            {
                title: 'All Bookings',
                url: '/bookings',
                icon: CalendarCheck,
            },
        ];
    } else if (role === 'owner') {
        mainNavItems = [
            {
                title: 'Owner Dashboard',
                url: '/dashboard',
                icon: LayoutGrid,
            },
            {
                title: 'My Parking Slots',
                url: '/slots',
                icon: ParkingSquare,
            },
            {
                title: 'Slot Bookings',
                url: '/bookings',
                icon: CalendarCheck,
            },
        ];
    } else {
        // Driver / Regular User
        mainNavItems = [
            {
                title: 'My Dashboard',
                url: '/dashboard',
                icon: LayoutGrid,
            },
            {
                title: 'Find & Book Parking',
                url: '/slots/browse',
                icon: Compass,
            },
            {
                title: 'My Bookings',
                url: '/bookings',
                icon: CalendarCheck,
            },
        ];
    }

    const footerNavItems: NavItem[] = [
        {
            title: `Role: ${role.toUpperCase()}`,
            url: '/dashboard',
            icon: Shield,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
