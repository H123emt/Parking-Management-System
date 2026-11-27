import { CircleParking } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="bg-primary text-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg shadow-sm">
                <CircleParking className="size-5" />
            </div>
            <div className="ml-2 grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-bold tracking-tight text-foreground">ParkingApp</span>
                <span className="truncate text-xs text-muted-foreground">Booking & Management</span>
            </div>
        </>
    );
}
