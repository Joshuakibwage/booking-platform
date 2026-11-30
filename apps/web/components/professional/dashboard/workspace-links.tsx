"use client";

import Link from "next/link";
import {
    ArrowUpRight,
    Briefcase,
    CalendarCheck,
    CalendarClock,
    type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion, type Variants } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

type WorkspaceLink = {
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
};

const workspaceLinks: WorkspaceLink[] = [
    {
        title: "Services",
        description: "Manage the services you offer.",
        href: "/professional/services",
        icon: Briefcase,
    },
    {
        title: "Availability",
        description: "Manage your weekly schedule.",
        href: "/professional/availability",
        icon: CalendarClock,
    },
    {
        title: "Bookings",
        description: "View and manage customer bookings.",
        href: "/professional/bookings",
        icon: CalendarCheck,
    },
];

export function WorkspaceLinks() {
    const reduce = useReducedMotion();

    const stack: Variants = {
        hidden: {},
        show: { transition: { staggerChildren: reduce ? 0 : 0.07 } },
    };

    const rise: Variants = {
        hidden: { opacity: 0, y: reduce ? 0 : 14 },
        show: {
            opacity: 1,
            y: 0,
            transition: { duration: reduce ? 0 : 0.55, ease: EASE },
        },
    };

    return (
        <section aria-labelledby="workspace-links-heading">
            <motion.h2
                variants={rise}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-40px" }}
                id="workspace-links-heading"
                className="mb-6 text-lg font-semibold"
            >
                Your workspace
            </motion.h2>

            <motion.ul
                className="grid gap-4 sm:grid-cols-3"
                variants={stack}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-40px" }}
            >
                {workspaceLinks.map((link) => {
                    const Icon = link.icon;

                    return (
                        <motion.li key={link.href} variants={rise}>
                            <Link
                                href={link.href}
                                className="group flex h-full flex-col rounded-2xl border bg-card p-6 transition-colors duration-300 hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
                            >
                                <div className="flex items-start justify-between">
                                
                                    <span
                                        aria-hidden="true"
                                        className="relative grid size-12 place-items-center"
                                    >
                                        <span className="shape-clover absolute inset-0 bg-primary/10 transition-colors duration-300 group-hover:bg-primary/20 motion-reduce:transition-none" />
                                        <Icon className="relative size-5 text-primary" />
                                    </span>

                                    <ArrowUpRight
                                        aria-hidden="true"
                                        className="size-4 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none"
                                    />
                                </div>

                                <h3 className="mt-8 font-medium">
                                    {link.title}
                                </h3>

                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    {link.description}
                                </p>
                            </Link>
                        </motion.li>
                    );
                })}
            </motion.ul>
        </section>
    );
}