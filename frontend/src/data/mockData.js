export const INITIAL_USER = {
  name: 'Elena Rostova',
  initials: 'ER',
  email: 'elena@codeatlas.dev',
  username: 'erostova',
  role: 'Staff Software Engineer',
  plan: 'Pro Developer (Unlimited Repos)',
  githubConnected: true,
};

export const INITIAL_REPOSITORIES = [
  {
    id: 'next-js',
    slug: 'vercel/next.js',
    owner: 'vercel',
    name: 'next.js',
    url: 'https://github.com/vercel/next.js',
    branch: 'canary',
    language: 'TypeScript',
    totalFiles: 4820,
    indexedFiles: 4820,
    status: 'Completed',
    description:
      'React framework featuring App Router, Server Components, and Turbopack bundler.',
    updatedAt: 'Updated 2h ago',
    shortCount: '4.8k',
  },
  {
    id: 'prisma',
    slug: 'prisma/prisma',
    owner: 'prisma',
    name: 'prisma',
    url: 'https://github.com/prisma/prisma',
    branch: 'main',
    language: 'TypeScript',
    totalFiles: 2140,
    indexedFiles: 2140,
    status: 'Completed',
    description:
      'Next-generation ORM for Node.js and TypeScript with declarative schema migrations.',
    updatedAt: 'Updated 5h ago',
    shortCount: '2.1k',
  },
  {
    id: 'stripe-node',
    slug: 'stripe/stripe-node',
    owner: 'stripe',
    name: 'stripe-node',
    url: 'https://github.com/stripe/stripe-node',
    branch: 'master',
    language: 'TypeScript',
    totalFiles: 1248,
    indexedFiles: 848,
    status: 'Indexing',
    description:
      'Official Node.js library for the Stripe REST API, webhooks, and typed resource clients.',
    updatedAt: '68% complete',
    shortCount: '68%',
  },
  {
    id: 'fastapi',
    slug: 'fastapi/fastapi',
    owner: 'fastapi',
    name: 'fastapi',
    url: 'https://github.com/fastapi/fastapi',
    branch: 'master',
    language: 'Python',
    totalFiles: 960,
    indexedFiles: 960,
    status: 'Completed',
    description:
      'High-performance Python web framework built on Starlette and Pydantic type annotations.',
    updatedAt: 'Updated 1d ago',
    shortCount: '960',
  },
];

export const INITIAL_ACTIVITY = [
  {
    id: 'act-1',
    icon: 'chat_bubble',
    iconColor: 'text-primary',
    title: 'Asked "How does authentication work?" in vercel/next.js',
    subtitle: '3 source files cited • 4 code snippets',
    time: '14m ago',
  },
  {
    id: 'act-2',
    icon: 'sync',
    iconColor: 'text-secondary',
    title: 'Started indexing stripe/stripe-node (branch master)',
    subtitle: '848 of 1,248 files embedded',
    time: '38m ago',
  },
  {
    id: 'act-3',
    icon: 'check_circle',
    iconColor: 'text-success',
    title: 'Completed indexing prisma/prisma',
    subtitle: '2,140 files processed in 42s',
    time: '5h ago',
  },
];

export const SUGGESTED_QUESTIONS = [
  'Explain the project architecture.',
  'How does authentication work?',
  'Where is the database connected?',
  'Explain the main entry point.',
];

export const INITIAL_CHAT_MESSAGES = {
  'next-js': [
    {
      id: 'm-1',
      role: 'user',
      content: 'Explain the main entry point for App Router request handling.',
    },
    {
      id: 'm-2',
      role: 'assistant',
      content:
        'Incoming App Router requests enter through `NextNodeServer.handleRequestImpl`, which resolves the matched route manifest before delegating to `renderToHTMLOrFlight`.',
      sources: [
        { filePath: 'next-server.ts:412', fullPath: 'packages/next/src/server/next-server.ts', lines: 'L412–438' },
        { filePath: 'app-render.tsx:89', fullPath: 'packages/next/src/server/app-render/app-render.tsx', lines: 'L89–114' },
      ],
    },
  ],
  prisma: [
    {
      id: 'm-3',
      role: 'user',
      content: 'Where is the database connected?',
    },
    {
      id: 'm-4',
      role: 'assistant',
      content:
        'Client connections are initialized lazily inside `PrismaClient.$connect()`, which delegates engine startup and pool configuration to `LibraryEngine.start()`.',
      sources: [
        { filePath: 'getPrismaClient.ts:204', fullPath: 'packages/client/src/runtime/getPrismaClient.ts', lines: 'L204–228' },
      ],
    },
  ],
  fastapi: [
    {
      id: 'm-5',
      role: 'user',
      content: 'Explain the dependency injection resolution tree.',
    },
    {
      id: 'm-6',
      role: 'assistant',
      content:
        'Dependencies are analyzed into a `Dependant` tree at route registration time via `get_dependant()`, then resolved per request inside `solve_dependencies()`.',
      sources: [
        { filePath: 'dependencies/utils.py:192', fullPath: 'fastapi/dependencies/utils.py', lines: 'L192–240' },
      ],
    },
  ],
  'stripe-node': [],
};

export const INITIAL_CHAT_HISTORY = [
  {
    id: 'h-1',
    dateGroup: 'Today • Dec 3, 2026',
    repoId: 'next-js',
    repoSlug: 'vercel/next.js',
    time: '14m ago',
    question: 'How does authentication work in Edge Middleware?',
    sourcesCount: 3,
  },
  {
    id: 'h-2',
    dateGroup: 'Today • Dec 3, 2026',
    repoId: 'prisma',
    repoSlug: 'prisma/prisma',
    time: '3h ago',
    question: 'Where is the database connection pool initialized?',
    sourcesCount: 4,
  },
  {
    id: 'h-3',
    dateGroup: 'Yesterday • Dec 2, 2026',
    repoId: 'fastapi',
    repoSlug: 'fastapi/fastapi',
    time: 'Dec 2, 4:18 PM',
    question: 'Explain the dependency injection resolution tree.',
    sourcesCount: 5,
  },
];

export const MOCK_SOURCE_DETAILS = {
  repoSlug: 'vercel/next.js',
  query: 'How does middleware authentication work?',
  summaryTitle: 'Edge Middleware Verification Flow',
  summaryIntro: 'Authentication in vercel/next.js executes at the edge before page rendering:',
  bullets: [
    {
      label: 'Token extraction:',
      text: 'getSessionCookie() reads the signed HTTP-only cookie from NextRequest.cookies.',
    },
    {
      label: 'JWT verification:',
      text: 'verifyAuthToken() validates the signature using Web Crypto APIs in the Edge Runtime.',
    },
    {
      label: 'Redirect fallback:',
      text: 'Unauthenticated requests are redirected to /login via NextResponse.redirect().',
    },
  ],
  files: [
    {
      id: 'src-1',
      path: 'packages/next/src/server/web/adapter.ts',
      shortRange: 'L42–58',
      headerRange: 'Lines 42–50',
      lines: [
        { num: 42, parts: [{ t: 'export async function ', c: 'text-secondary' }, { t: 'adapter', c: 'text-primary' }, { t: '(params: AdapterOptions) {' }] },
        { num: 43, parts: [{ t: '  ' }, { t: 'const', c: 'text-secondary' }, { t: ' request = ' }, { t: 'new', c: 'text-secondary' }, { t: ' NextRequest(params.request);' }] },
        { num: 44, parts: [{ t: '  ' }, { t: 'const', c: 'text-secondary' }, { t: ' session = request.cookies.' }, { t: 'get', c: 'text-primary' }, { t: '(' }, { t: "'ca_session'", c: 'text-success' }, { t: ');' }] },
        { num: 45, parts: [{ t: '  ' }, { t: 'if', c: 'text-secondary' }, { t: ' (!session) {' }] },
        { num: 46, parts: [{ t: '    ' }, { t: 'return', c: 'text-secondary' }, { t: ' NextResponse.' }, { t: 'redirect', c: 'text-primary' }, { t: '(' }, { t: "'/login'", c: 'text-success' }, { t: ');' }] },
        { num: 47, parts: [{ t: '  }' }] },
        { num: 48, parts: [{ t: '  ' }, { t: 'return', c: 'text-secondary' }, { t: ' ' }, { t: 'verifyAuthToken', c: 'text-primary' }, { t: '(session.value);' }] },
        { num: 49, parts: [{ t: '}' }] },
      ],
    },
    {
      id: 'src-2',
      path: 'packages/next/src/server/web/spec-extension/cookies.ts',
      shortRange: 'L112–125',
      headerRange: 'Lines 112–118',
      lines: [
        { num: 112, parts: [{ t: 'export class ', c: 'text-secondary' }, { t: 'RequestCookies', c: 'text-primary' }, { t: ' {' }] },
        { num: 113, parts: [{ t: '  ' }, { t: 'get', c: 'text-primary' }, { t: '(name: ' }, { t: 'string', c: 'text-warning' }, { t: ') {' }] },
        { num: 114, parts: [{ t: '    ' }, { t: 'return this', c: 'text-secondary' }, { t: '._parsed.' }, { t: 'get', c: 'text-primary' }, { t: '(name);' }] },
        { num: 115, parts: [{ t: '  }' }] },
        { num: 116, parts: [{ t: '}' }] },
      ],
    },
  ],
};
