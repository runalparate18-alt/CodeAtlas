/**
 * Footer for the CodeAtlas landing page.
 */
export function LandingFooter() {
  return (
    <footer className="border-t border-outline-variant/40 bg-surface-container-lowest py-gutter-lg">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span
            className="material-symbols-outlined text-primary text-title-md"
            aria-hidden="true"
          >
            hub
          </span>
          <span className="font-label text-label-md text-on-surface-variant">
            CodeAtlas — AI-Powered GitHub Repository Assistant
          </span>
        </div>
        <p className="font-body text-body-sm text-outline">
          © 2026 CodeAtlas Inc. Built for software engineering teams.
        </p>
      </div>
    </footer>
  );
}
