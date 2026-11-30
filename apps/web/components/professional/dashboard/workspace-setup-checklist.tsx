"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { motion, useReducedMotion, type Variants } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

export type WorkspaceSetupItem = {
    label: string;
    description: string;
    href: string;
    complete: boolean;
};

type WorkspaceSetupChecklistProps = {
    items: WorkspaceSetupItem[];
    isLoading: boolean;
    isError: boolean;
};

export function WorkspaceSetupChecklist({
    items,
    isLoading,
    isError,
}: WorkspaceSetupChecklistProps) {
    const reduce = useReducedMotion();

    const completedItems = items.filter(
        (item) => item.complete,
    ).length;

    const stack: Variants = {
        hidden: {},
        show: { transition: { staggerChildren: reduce ? 0 : 0.07 } },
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
            aria-labelledby="setup-heading"
            className="relative isolate mt-14 overflow-hidden rounded-2xl border bg-card p-6 sm:p-8"
        >
    
            <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 -z-10 size-20 rounded-bl-full bg-primary/10"
            />

            <div className="flex flex-wrap items-start justify-between gap-3 pr-12">
                <div>
                    <h2
                        id="setup-heading"
                        className="text-lg font-semibold"
                    >
                        Get your workspace ready
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Complete these steps to prepare for customer bookings.
                    </p>
                </div>

                {!isLoading && !isError && (
                    <span className="text-sm tabular-nums text-muted-foreground">
                        {completedItems} of {items.length} complete
                    </span>
                )}
            </div>
            
            {!isLoading && !isError && (
                <div
                    role="progressbar"
                    aria-label="Setup progress"
                    aria-valuemin={0}
                    aria-valuemax={items.length}
                    aria-valuenow={completedItems}
                    className="mt-6 h-1 overflow-hidden rounded-full bg-muted"
                >
                    <motion.div
                        className="h-full origin-left bg-primary"
                        initial={{ scaleX: 0 }}
                        animate={{
                            scaleX: items.length
                                ? completedItems / items.length
                                : 0,
                        }}
                        transition={{
                            duration: reduce ? 0 : 0.8,
                            ease: EASE,
                            delay: reduce ? 0 : 0.2,
                        }}
                    />
                </div>
            )}

            {isLoading ? (
                <div
                    role="status"
                    aria-label="Loading workspace setup"
                    className="mt-8 space-y-4"
                >
                    {items.map((item) => (
                        <div
                            key={item.label}
                            className="h-16 animate-pulse rounded-lg bg-muted motion-reduce:animate-none"
                        />
                    ))}
                </div>
            ) : isError ? (
                <p
                    role="alert"
                    className="mt-8 text-sm text-destructive"
                >
                    We couldn&apos;t load your workspace setup. Please try again.
                </p>
            ) : (
                <motion.ul
                    className="mt-8 divide-y"
                    variants={stack}
                    initial="hidden"
                    animate="show"
                >
                    {items.map((item) => (
                        <motion.li
                            key={item.label}
                            variants={rise}
                            className="flex items-center justify-between gap-4 py-5 first:pt-0 last:pb-0"
                        >
                            <div className="flex items-start gap-4">
                                {/* Open circle, or a clover with a check once the step is done */}
                                <span
                                    aria-hidden="true"
                                    className="relative mt-0.5 grid size-6 shrink-0 place-items-center"
                                >
                                    {item.complete ? (
                                        <motion.span
                                            key="done"
                                            className="absolute inset-0 grid place-items-center"
                                            initial={{
                                                opacity: 0,
                                                scale: reduce ? 1 : 0.6,
                                            }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={
                                                reduce
                                                    ? { duration: 0 }
                                                    : {
                                                          type: "spring",
                                                          stiffness: 380,
                                                          damping: 24,
                                                      }
                                            }
                                        >
                                            <span className="shape-clover absolute inset-0 bg-primary" />
                                            <Check
                                                className="relative size-3 text-primary-foreground"
                                                strokeWidth={3}
                                            />
                                        </motion.span>
                                    ) : (
                                        <span className="size-5 rounded-full border border-muted-foreground/40" />
                                    )}
                                </span>

                                <div>
                                    <p className="text-sm font-medium">
                                        {item.label}
                                    </p>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {item.description}
                                    </p>
                                </div>
                            </div>

                            <Link
                                href={item.href}
                                className="shrink-0 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {item.complete ? "Manage" : "Set up"}
                            </Link>
                        </motion.li>
                    ))}
                </motion.ul>
            )}
        </section>
    );
}