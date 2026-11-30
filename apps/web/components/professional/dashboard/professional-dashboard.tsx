
"use client";

import { useCurrentUser } from "@/hooks/auth/use-current-user";
import { useProfessionalProfile } from "@/hooks/professional/use-professional-profile";
import { useProfessionalServices } from "@/hooks/professional/use-professional-services";
import { useWeeklyAvailability } from "@/hooks/professional/use-weekly-availability";
import { useUpcomingProfessionalBookings } from "@/hooks/professional/use-upcoming-professional-bookings";

import { DashboardHeader } from "./dashboard-header";
import { WorkspaceLinks } from "./workspace-links";
import {
    WorkspaceSetupChecklist,
    type WorkspaceSetupItem,
} from "./workspace-setup-checklist";
import { UpcomingBookings } from "./upcoming-bookings";

export function ProfessionalDashboard() {
    const currentUser = useCurrentUser();
    const profile = useProfessionalProfile();
    const services = useProfessionalServices();
    const availability = useWeeklyAvailability();

    const timeZone = profile.data?.time_zone ?? "UTC";

    const bookings = useUpcomingProfessionalBookings(timeZone);

    const setupItems: WorkspaceSetupItem[] = [
        {
            label: "Create your professional profile",
            description: "Add the details customers need to know about you.",
            href: "/professional/settings",
            complete: currentUser.data?.hasProfessionalProfile ?? false,
        },
        {
            label: "Add a service",
            description: "Make at least one service available for booking.",
            href: "/professional/services",
            complete:
                services.data?.some((service) => service.is_active) ?? false,
        },
        {
            label: "Set your availability",
            description: "Choose the days and times customers can book you.",
            href: "/professional/availability",
            complete: (availability.data?.length ?? 0) > 0,
        },
    ];

    const setupLoading =
        currentUser.isPending ||
        services.isPending ||
        availability.isPending;

    const setupError =
        currentUser.isError ||
        services.isError ||
        availability.isError;

    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <DashboardHeader
                displayName={currentUser.data?.displayName}
            />

            <WorkspaceLinks />

            <WorkspaceSetupChecklist
                items={setupItems}
                isLoading={setupLoading}
                isError={setupError}
            />

            <UpcomingBookings
                bookings={bookings.data ?? []}
                isLoading={bookings.isPending}
                isError={bookings.isError}
            />
        </div>
    );
}
