import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const utmUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm px-6 py-4 flex items-center gap-4">
        <div className="flex items-center gap-3">
          {/* Eye icon logo */}
          <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 text-primary fill-current"
              aria-hidden="true"
            >
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
            </svg>
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-foreground leading-none tracking-tight">
              DrowsyGuard
            </h1>
            <p className="text-muted-foreground text-xs mt-0.5">
              Driver Drowsiness Detection Simulator
            </p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">
            v1.0 · Educational
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 bg-background overflow-auto">{children}</main>

      {/* Footer */}
      <footer className="bg-card border-t border-border px-6 py-3 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          © {year}. Built with love using{" "}
          <a
            href={utmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:text-primary/80 transition-colors"
          >
            caffeine.ai
          </a>
        </span>
        <span className="text-xs text-muted-foreground font-mono">
          Driver Safety Simulation · Educational Use Only
        </span>
      </footer>
    </div>
  );
}
