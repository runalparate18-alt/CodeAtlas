const FEATURES = [
  {
    icon: 'account_tree',
    accent: 'primary',
    title: 'AST-Aware Indexing',
    description:
      'Splits repositories along function, class, and module boundaries so vector retrieval preserves complete logical context.',
  },
  {
    icon: 'code_blocks',
    accent: 'secondary',
    title: 'Verified File Citations',
    description:
      'Every claim is anchored to real repository paths and line ranges, rendered in syntax-highlighted snippet cards.',
  },
  {
    icon: 'forum',
    accent: 'primary',
    title: 'Multi-Repo Conversations',
    description:
      'Switch seamlessly between indexed repositories, revisit past architectural threads, and onboard engineers in minutes.',
  },
];

const ACCENT_STYLES = {
  primary: 'bg-primary/15 border-primary/30 text-primary',
  secondary: 'bg-secondary/15 border-secondary/30 text-secondary',
};

/**
 * Three-column feature overview section.
 */
export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-t border-outline-variant/40 bg-surface-container-lowest/60 py-section"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-sm max-w-2xl">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Built for deep codebase orientation
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Stop grepping across unfamiliar directories. CodeAtlas indexes symbol
            relationships and retrieves exact context before generating an answer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg flex flex-col gap-gutter-md h-full"
            >
              <div
                className={`w-10 h-10 rounded border flex items-center justify-center ${ACCENT_STYLES[feature.accent]}`}
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  {feature.icon}
                </span>
              </div>
              <h3 className="font-headline text-headline-sm text-on-surface">
                {feature.title}
              </h3>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
