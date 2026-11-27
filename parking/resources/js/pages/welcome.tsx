import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Parking App" />
            <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-foreground">
                <div className="flex flex-col items-center justify-center gap-6 text-center">
                    <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
                        Parking App
                    </h1>

                    <div className="flex items-center gap-4">
                        {auth?.user ? (
                            <Link href={route('dashboard')}>
                                <Button size="lg" className="px-8 text-base font-semibold">
                                    Go to Dashboard
                                </Button>
                            </Link>
                        ) : (
                            <>
                                <Link href={route('login')}>
                                    <Button size="lg" className="min-w-32 text-base font-semibold">
                                        Log In
                                    </Button>
                                </Link>
                                <Link href={route('register')}>
                                    <Button size="lg" variant="outline" className="min-w-32 text-base font-semibold">
                                        Register
                                    </Button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
