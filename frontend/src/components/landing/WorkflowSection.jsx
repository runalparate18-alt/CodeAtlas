const WORKFLOW_STEPS = [
  {
    icon: 'link',
    label: 'Step 1 • Connect',
    accentClass: 'text-primary',
    title: 'Paste a GitHub repository URL',
    description:
      'Validate branch availability, file count, and language breakdown before queuing ingestion.',
  },
  {
    icon: 'memory',
    label: 'Step 2 • Index',
    accentClass: 'text-secondary',
    title: 'Track real-time RAG indexing',
    description:
      'Watch files processed, AST parsing progress, and embedding completion with clear status indicators.',
  },
  {
    icon: 'question_answer',
    label: 'Step 3 • Query',
    accentClass: 'text-success',
    title: 'Ask questions with source proof',
    description:
      'Explore architecture, authentication, and database wiring with clickable file and line references.',
  },
];

/**
 * Three-step workflow section explaining how CodeAtlas works.
 */
export function WorkflowSection() {
  return (
    <section id="workflow" className="border-t border-outline-variant/40 py-section">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-sm max-w-2xl">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            From repository URL to answers in three steps
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Zero local cloning required. Point CodeAtlas at a repository and start querying.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {WORKFLOW_STEPS.map((step) => (
            <article
              key={step.label}
              className="bg-surface-container-low border border-outline-variant/60 rounded-md p-gutter-lg flex flex-col gap-gutter-sm h-full"
            >
              <div className={`flex items-center gap-gutter-sm ${step.accentClass}`}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {step.icon}
                </span>
                <span className="font-label text-label-md">{step.label}</span>
              </div>
              <h3 className="font-title text-title-md text-on-surface">{step.title}</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
