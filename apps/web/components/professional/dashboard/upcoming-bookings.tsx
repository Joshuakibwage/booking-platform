"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion, type Variants } from "motion/react";

import type { BookingListItem } from "@/lib/api/booking.api";
import {
    formatBookingDate,
    formatBookingTime,
} from "@/lib/utils/booking-formatters";

const EASE = [0.22, 1, 0.36, 1] as const;

type UpcomingBookingsProps = {
    bookings: BookingListItem[];
    isLoading: boolean;
    isError: boolean;
};

export function UpcomingBookings({
    bookings,
    isLoading,
    isError,
}: UpcomingBookingsProps) {
    const reduce = useReducedMotion();

    const stack: Variants = {
        hidden: {},
        show: { transition: { staggerChildren: reduce ? 0 : 0.06 } },
    };

    const rise: Variants = {
        hidden: { opacity: 0, y: reduce ? 0 : 10 },
        show: {
            opacity: 1,
            y: 0,
            transition: { duration: reduce ? 0 : 0.5, ease: EASE },
        },
    };

    return (
        <section
            aria-labelledby="upcoming-bookings-heading"
            className="mt-14"
        >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2
                        id="upcoming-bookings-heading"
                        className="text-lg font-semibold"
                    >
                        Upcoming bookings
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Your next confirmed customer appointments.
                    </p>
                </div>

                <Link
                    href="/professional/bookings"
                    className="group inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    View all bookings
                    <ArrowUpRight
                        aria-hidden="true"
                        className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                </Link>
            </div>

            {isLoading ? (
                <div
                    role="status"
                    aria-label="Loading upcoming bookings"
                    className="space-y-3"
                >
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-20 animate-pulse rounded-xl border bg-muted/50 motion-reduce:animate-none"
                        />
                    ))}
                </div>
            ) : isError ? (
                <p
                    role="alert"
                    className="rounded-xl border p-5 text-sm text-destructive"
                >
                    We couldn&apos;t load your upcoming bookings. Please try again
                    later.
                </p>
            ) : bookings.length === 0 ? (
                <motion.div
                    initial={{ opacity: 0, y: reduce ? 0 : 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
                    className="relative isolate overflow-hidden rounded-3xl rounded-tr-[5rem] bg-secondary px-8 py-12 sm:px-12"
                >
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 right-0 -z-10 size-24 rounded-tl-full bg-primary/15 sm:size-32"
                    />

                    <p className="font-medium">No upcoming bookings</p>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                        Confirmed appointments will appear here when customers
                        book your services.
                    </p>
                </motion.div>
            ) : (
                <motion.ul
                    className="divide-y border-y"
                    variants={stack}
                    initial="hidden"
                    animate="show"
                >
                    {bookings.map((booking) => {
                        const start = new Date(booking.start_time);
                        const timeZone = booking.professional_time_zone;

                        return (
                            <motion.li
                                key={booking.booking_id}
                                variants={rise}
                                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex items-center gap-4">
                                    
                                    <div
                                        aria-hidden="true"
                                        className="grid h-14 w-12 shrink-0 place-items-center rounded-t-full rounded-b-lg bg-primary/10 text-center leading-none text-primary"
                                    >
                                        <span className="mt-2 block">
                                            <span className="block text-[10px] font-medium uppercase">
                                                {new Intl.DateTimeFormat(
                                                    undefined,
                                                    { month: "short", timeZone },
                                                ).format(start)}
                                            </span>
                                            <span className="mt-0.5 block text-lg font-semibold tabular-nums">
                                                {new Intl.DateTimeFormat(
                                                    undefined,
                                                    { day: "numeric", timeZone },
                                                ).format(start)}
                                            </span>
                                        </span>
                                    </div>

                                    <div>
                                        <p className="font-medium">
                                            {booking.service_name}
                                        </p>

                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {booking.customer_display_name}
                                        </p>
                                    </div>
                                </div>

                                <div className="text-sm sm:text-right">
                                    <p className="font-medium">
                                        {formatBookingDate(
                                            booking.start_time,
                                            booking.professional_time_zone,
                                        )}
                                    </p>

                                    <p className="mt-1 text-muted-foreground">
                                        {formatBookingTime(
                                            booking.start_time,
                                            booking.professional_time_zone,
                                        )}
                                    </p>
                                </div>
                            </motion.li>
                        );
                    })}
                </motion.ul>
            )}
        </section>
    );
}