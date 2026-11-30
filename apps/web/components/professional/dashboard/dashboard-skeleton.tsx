
export function DashboardSkeleton() {
    return (
        <main
            aria-label="Loading professional dashboard"
            aria-busy="true"
            className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
        >
            <div role="status" className="sr-only">
                Loading your professional dashboard...
            </div>

            {/* Dashboard heading */}
            <div className="mb-14 space-y-4">
                <div className="h-4 w-36 animate-pulse rounded bg-muted" />
                <div className="h-10 w-72 max-w-full animate-pulse rounded-lg bg-muted" />
                <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
            </div>

            {/* Workspace navigation cards */}
            <section
                aria-label="Loading workspace navigation"
                className="grid gap-4 sm:grid-cols-3"
            >
                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className="h-44 animate-pulse rounded-2xl border bg-card p-6"
                    >
                        <div className="size-12 rounded-xl bg-muted" />
                        <div className="mt-8 h-4 w-24 rounded bg-muted" />
                        <div className="mt-3 h-3 w-40 max-w-full rounded bg-muted" />
                    </div>
                ))}
            </section>

            {/* Workspace setup */}
            <section
                aria-label="Loading workspace setup"
                className="relative mt-14 overflow-hidden rounded-2xl border bg-card p-6 sm:p-8"
            >
                <div className="h-5 w-48 rounded bg-muted" />
                <div className="mt-3 h-3 w-72 max-w-full rounded bg-muted" />
                <div className="mt-8 h-1 rounded-full bg-muted" />

                <div className="mt-8 divide-y">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="flex items-center justify-between gap-4 py-5"
                        >
                            <div className="flex flex-1 items-start gap-4">
                                <div className="size-6 shrink-0 animate-pulse rounded-full bg-muted" />
                                <div className="flex-1 space-y-3">
                                    <div className="h-4 w-44 max-w-full animate-pulse rounded bg-muted" />
                                    <div className="h-3 w-64 max-w-full animate-pulse rounded bg-muted" />
                                </div>
                            </div>
                            <div className="h-4 w-12 animate-pulse rounded bg-muted" />
                        </div>
                    ))}
                </div>
            </section>

            {/* Upcoming bookings */}
            <section
                aria-label="Loading upcoming bookings"
                className="mt-14"
            >
                <div className="mb-6 flex items-center justify-between gap-4">
                    <div className="space-y-3">
                        <div className="h-5 w-40 animate-pulse rounded bg-muted" />
                        <div className="h-3 w-64 max-w-full animate-pulse rounded bg-muted" />
                    </div>
                    <div className="h-4 w-28 animate-pulse rounded bg-muted" />
                </div>

                <div className="divide-y border-y">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="flex items-center justify-between gap-4 py-5"
                        >
                            <div className="flex items-center gap-4">
                                <div className="h-14 w-12 animate-pulse rounded-xl bg-muted" />
                                <div className="space-y-3">
                                    <div className="h-4 w-36 animate-pulse rounded bg-muted" />
                                    <div className="h-3 w-28 animate-pulse rounded bg-muted" />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                                <div className="h-3 w-20 animate-pulse rounded bg-muted" />
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}
