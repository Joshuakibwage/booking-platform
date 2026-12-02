"use client";

import type { PointerEvent } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { stiffness: 120, damping: 20, mass: 0.8 };

export default function NotFound() {
  const reduce = useReducedMotion();

  // Pointer position over the page, smoothed. The two shapes drift at different depths.
  const nx = useSpring(useMotionValue(0), SPRING);
  const ny = useSpring(useMotionValue(0), SPRING);
  const cloverX = useTransform(nx, [-0.5, 0.5], [-12, 12]);
  const cloverY = useTransform(ny, [-0.5, 0.5], [-10, 10]);
  const quarterX = useTransform(nx, [-0.5, 0.5], [16, -16]);
  const quarterY = useTransform(ny, [-0.5, 0.5], [12, -12]);

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (reduce || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();
    nx.set((event.clientX - rect.left) / rect.width - 0.5);
    ny.set((event.clientY - rect.top) / rect.height - 0.5);
  }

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
    <main
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        nx.set(0);
        ny.set(0);
      }}
      className="flex flex-1 items-center px-6 py-20"
    >
      <div className="mx-auto grid w-full max-w-4xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <motion.div
          className="order-last lg:order-first"
          variants={stack}
          initial="hidden"
          animate="show"
        >
          <motion.h1
            variants={rise}
            className="text-4xl font-semibold tracking-tight sm:text-5xl"
          >
            Page not found
          </motion.h1>

          <motion.p
            variants={rise}
            className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground"
          >
            Sorry, we couldn&apos;t find the page you&apos;re looking for. It
            may have been moved, removed, or the link might be incorrect.
          </motion.p>

          <motion.div variants={rise} className="mt-8">
            <Link
              href="/"
              className="text-sm font-medium underline underline-offset-4 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Back to home
            </Link>
          </motion.div>
        </motion.div>

        {/* One clover (CSS mask) with 404 on top, and a quarter-circle accent */}
        <motion.div
          aria-hidden="true"
          className="relative mx-auto size-56 sm:size-72"
          initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.9, ease: EASE }}
        >
          <motion.div
            className="absolute -bottom-3 -left-3 size-[38%]"
            style={{ x: quarterX, y: quarterY }}
          >
            <div className="size-full rounded-tr-full bg-primary" />
          </motion.div>

          <motion.div className="absolute inset-0" style={{ x: cloverX, y: cloverY }}>
            <div className="shape-clover size-full bg-primary/10" />

            <span className="absolute inset-0 grid place-items-center text-6xl font-semibold tracking-tighter text-primary tabular-nums sm:text-7xl">
              404
            </span>
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}