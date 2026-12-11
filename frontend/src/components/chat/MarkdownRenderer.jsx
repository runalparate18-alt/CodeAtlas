import { parseInlineTokens, parseMarkdownBlocks } from '../../utils/markdownParser';

function renderInline(text) {
  const tokens = parseInlineTokens(text);
  return tokens.map((token, idx) => {
    switch (token.type) {
      case 'code':
        return (
          <code
            key={idx}
            className="font-mono text-mono-sm text-primary bg-surface-container-lowest px-gutter-xs py-0.5 rounded-sm border border-outline-variant/40"
          >
            {token.value}
          </code>
        );
      case 'bold':
        return (
          <strong key={idx} className="font-semibold text-on-surface">
            {token.value}
          </strong>
        );
      case 'italic':
        return (
          <em key={idx} className="italic text-on-surface">
            {token.value}
          </em>
        );
      case 'link':
        return (
          <a
            key={idx}
            href={token.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline hover:text-primary-container transition-colors"
          >
            {token.label}
          </a>
        );
      default:
        return <span key={idx}>{token.value}</span>;
    }
  });
}

const HEADING_CLASSES = {
  1: 'font-headline text-headline-md text-on-surface mt-gutter-xs',
  2: 'font-headline text-headline-sm text-on-surface mt-gutter-xs',
  3: 'font-title text-title-md text-on-surface mt-gutter-xs',
  4: 'font-label text-label-lg text-on-surface mt-gutter-xs',
};

/**
 * Safe, dark-themed Markdown renderer for AI assistant responses.
 * Renders all content as React elements without dangerouslySetInnerHTML.
 */
export function MarkdownRenderer({ content }) {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className="flex flex-col gap-gutter-sm font-body text-body-md text-on-surface-variant leading-relaxed">
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          const Tag = `h${block.level}`;
          return (
            <Tag key={idx} className={HEADING_CLASSES[block.level] || HEADING_CLASSES[3]}>
              {renderInline(block.text)}
            </Tag>
          );
        }

        if (block.type === 'codeblock') {
          return (
            <div
              key={idx}
              className="bg-surface-container-lowest border border-outline-variant/60 rounded overflow-hidden my-gutter-xs"
            >
              <div className="px-gutter-sm py-gutter-xs bg-surface-container-low border-b border-outline-variant/40 flex items-center justify-between">
                <span className="font-mono text-mono-sm text-outline">
                  {block.language}
                </span>
              </div>
              <pre className="p-gutter-sm font-mono text-mono-sm text-on-surface overflow-x-auto leading-relaxed">
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={idx} className="list-disc pl-gutter-lg flex flex-col gap-gutter-xs">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="text-pretty">
                  {renderInline(item)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={idx} className="list-decimal pl-gutter-lg flex flex-col gap-gutter-xs">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="text-pretty">
                  {renderInline(item)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className="text-pretty">
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}
