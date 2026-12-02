"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";
import { motion, useReducedMotion, type Variants } from "motion/react";

import { Button } from "@/components/ui/button";

const EASE = [0.22, 1, 0.36, 1] as const;

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const reduce = useReducedMotion();

  useEffect(() => {
    // Report the error to an error-tracking service when configured.
    console.error("Application error:", error);
  }, [error]);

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
    <main className="flex flex-1 items-center px-6 py-20">
      <div className="mx-auto grid w-full max-w-4xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <motion.div
          className="order-last lg:order-first"
          variants={stack}
          initial="hidden"
          animate="show"
        >
          <motion.h1
            variants={rise}
            className="text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            We hit an unexpected error
          </motion.h1>

          <motion.p
            variants={rise}
            className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground"
          >
            Something went wrong while loading this page. You can try again or
            return to the homepage.
          </motion.p>

          {error.digest && (
            <motion.p
              variants={rise}
              className="mt-4 font-mono text-xs text-muted-foreground"
            >
              Error reference: {error.digest}
            </motion.p>
          )}

          <motion.div
            variants={rise}
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4"
          >
            <Button onClick={reset} size="lg" className="group">
              <RefreshCw className="transition-transform duration-500 group-hover:rotate-180 motion-reduce:transition-none" />
              Try again
            </Button>

            <Link
              href="/"
              className="text-sm font-medium underline underline-offset-4 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Back to home
            </Link>
          </motion.div>
        </motion.div>

        {/* One clover (CSS mask) with the alert icon on top */}
        <motion.div
          aria-hidden="true"
          className="relative mx-auto size-56 sm:size-72"
          initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.9, ease: EASE }}
        >
          <div className="shape-clover absolute inset-0 bg-destructive/10" />

          <span className="absolute inset-0 grid place-items-center text-destructive">
            <AlertCircle className="size-16 sm:size-20" strokeWidth={1.5} />
          </span>
        </motion.div>
      </div>
    </main>
  );
}