import { createContext, useContext, useState } from 'react';
import {
  INITIAL_ACTIVITY,
  INITIAL_CHAT_HISTORY,
  INITIAL_CHAT_MESSAGES,
  INITIAL_REPOSITORIES,
  INITIAL_USER,
} from '../data/mockData';

const AppContext = createContext(null);

function computeInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(INITIAL_USER);
  const [repositories, setRepositories] = useState(INITIAL_REPOSITORIES);
  const [activeRepoId, setActiveRepoId] = useState('next-js');
  const [chatMessages, setChatMessages] = useState(INITIAL_CHAT_MESSAGES);
  const [chatHistory, setChatHistory] = useState(INITIAL_CHAT_HISTORY);
  const [activity] = useState(INITIAL_ACTIVITY);

  const updateUser = (updates) => {
    setUser((prev) => {
      const nextName = updates.name ?? prev.name;
      return {
        ...prev,
        ...updates,
        initials: computeInitials(nextName),
      };
    });
  };

  const addRepository = ({ owner, name, url, branch = 'main', language = 'TypeScript', totalFiles = 640 }) => {
    const id = `${owner}-${name}`.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const slug = `${owner}/${name}`;
    const existing = repositories.find((r) => r.slug.toLowerCase() === slug.toLowerCase());
    if (existing) {
      setActiveRepoId(existing.id);
      return existing;
    }

    const newRepo = {
      id,
      slug,
      owner,
      name,
      url,
      branch,
      language,
      totalFiles,
      indexedFiles: 0,
      status: 'Indexing',
      description: `Repository ${slug} queued for AST parsing and vector indexing.`,
      updatedAt: '0% complete',
      shortCount: '0%',
    };

    setRepositories((prev) => [newRepo, ...prev]);
    setChatMessages((prev) => ({ ...prev, [id]: [] }));
    setActiveRepoId(id);
    return newRepo;
  };

  const askQuestion = (repoId, question) => {
    const repo = repositories.find((r) => r.id === repoId) || repositories[0];
    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: question };
    const assistantMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      content: `Based on the indexed chunks in \`${repo.slug}\`, this behavior is coordinated in the primary module entry point and validated before execution.`,
      sources: [
        { filePath: 'src/index.ts:18', fullPath: 'src/index.ts', lines: 'L18–42' },
        { filePath: 'src/core/handler.ts:64', fullPath: 'src/core/handler.ts', lines: 'L64–91' },
      ],
    };

    setChatMessages((prev) => ({
      ...prev,
      [repo.id]: [...(prev[repo.id] || []), userMsg, assistantMsg],
    }));

    setChatHistory((prev) => [
      {
        id: `h-${Date.now()}`,
        dateGroup: 'Today • Dec 3, 2026',
        repoId: repo.id,
        repoSlug: repo.slug,
        time: 'Just now',
        question,
        sourcesCount: 2,
      },
      ...prev,
    ]);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        updateUser,
        repositories,
        setRepositories,
        activeRepoId,
        setActiveRepoId,
        addRepository,
        chatMessages,
        askQuestion,
        chatHistory,
        activity,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
