
"use client";

import { useQuery } from "@tanstack/react-query";
import { getProfessionalBookings } from "@/lib/api/booking.api";
import { queryKeys } from "@/lib/query-keys";

function getDateInTimeZone(date: Date, timeZone: string) {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);

    const values = Object.fromEntries(
        parts.map(({ type, value }) => [type, value]),
    );

    return `${values.year}-${values.month}-${values.day}`;
}

export function useUpcomingProfessionalBookings(timeZone: string) {
    return useQuery({
        queryKey: [
            ...queryKeys.professional.bookings({
                status: "confirmed",
                limit: 100,
            }),
            "upcoming",
            timeZone,
        ],
        queryFn: async () => {
            const now = new Date();

            const response = await getProfessionalBookings({
                status: "confirmed",
                from: getDateInTimeZone(now, timeZone),
                limit: 100,
            });

            return response.bookings
                .filter(
                    (booking) =>
                        new Date(booking.start_time).getTime() >=
                        now.getTime(),
                )
                .sort(
                    (a, b) =>
                        new Date(a.start_time).getTime() -
                        new Date(b.start_time).getTime(),
                )
                .slice(0, 3);
        },
    });
}
