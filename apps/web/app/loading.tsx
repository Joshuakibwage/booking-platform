export default function Loading() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      {/* Fades in after a short delay, so quick loads don't flash this screen */}
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-5 animate-in fade-in duration-500 fill-mode-backwards [animation-delay:300ms] motion-reduce:animate-none"
      >
        {/* Clover (CSS mask) turning slowly */}
        <span
          aria-hidden="true"
          className="shape-clover size-12 shrink-0 animate-spin bg-primary/80 [animation-duration:3s] motion-reduce:animate-none"
        />

        <div>
          <p className="text-sm font-medium text-foreground">
            Loading Schedulyn
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Just a moment while we get things ready.
          </p>
        </div>
      </div>
    </main>
  );
}