"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

type DashboardHeaderProps = {
    displayName?: string;
};

export function DashboardHeader({
    displayName,
}: DashboardHeaderProps) {
    const reduce = useReducedMotion();

    const stack: Variants = {
        hidden: {},
        show: { transition: { staggerChildren: reduce ? 0 : 0.08 } },
    };

    const rise: Variants = {
        hidden: { opacity: 0, y: reduce ? 0 : 14 },
        show: {
            opacity: 1,
            y: 0,
            transition: { duration: reduce ? 0 : 0.6, ease: EASE },
        },
    };

    return (
        <motion.header
            className="mb-14"
            variants={stack}
            initial="hidden"
            animate="show"
        >
            <motion.p
                variants={rise}
                className="text-sm font-medium text-muted-foreground"
            >
                Professional workspace
            </motion.p>

            <motion.h1
                variants={rise}
                className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
                Welcome back{displayName ? `, ${displayName}` : ""}
            </motion.h1>

            <motion.p variants={rise} className="mt-3 text-muted-foreground">
                Manage your services, availability, and customer bookings.
            </motion.p>
        </motion.header>
    );
}