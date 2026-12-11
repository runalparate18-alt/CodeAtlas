import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getStoredToken, setStoredToken } from '../api/client';
import { authApi, chatApi, repoApi } from '../api/services';

const AppContext = createContext(null);

function computeInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeUser(raw) {
  if (!raw) return null;
  return {
    ...raw,
    id: raw._id || raw.id,
    initials: computeInitials(raw.name),
    username: raw.githubUsername || raw.username || '',
    role: raw.role || 'Developer',
    plan: raw.plan || 'Pro Developer (Unlimited Repos)',
  };
}

export function formatRepoStatus(status) {
  const s = String(status || 'pending').toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function AppProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));

  const [repositories, setRepositories] = useState([]);
  const [reposLoading, setReposLoading] = useState(false);
  const [reposError, setReposError] = useState('');
  const [activeRepoId, setActiveRepoId] = useState('');

  const [chatMessages, setChatMessages] = useState({});
  const [chatIds, setChatIds] = useState({});
  const [chatHistory, setChatHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedSourceContext, setSelectedSourceContext] = useState(null);

  const clearSession = useCallback(() => {
    setStoredToken('');
    setToken('');
    setUser(null);
    setRepositories([]);
    setActiveRepoId('');
    setChatMessages({});
    setChatIds({});
    setChatHistory([]);
    setSelectedSourceContext(null);
  }, []);

  const fetchWorkspaceData = useCallback(async () => {
    setReposLoading(true);
    setHistoryLoading(true);
    setReposError('');
    try {
      const [repoRes, histRes] = await Promise.all([
        repoApi.list(),
        chatApi.listHistory(),
      ]);
      const repos = repoRes?.data?.repositories || [];
      setRepositories(repos);
      setActiveRepoId((prev) => {
        if (prev && repos.some((r) => r._id === prev)) return prev;
        return repos[0]?._id || '';
      });
      setChatHistory(histRes?.data?.chats || []);
    } catch (err) {
      if (err.status === 401) {
        clearSession();
      } else {
        setReposError(err.message || 'Failed to load workspace data.');
      }
    } finally {
      setReposLoading(false);
      setHistoryLoading(false);
    }
  }, [clearSession]);

  // Restore session on initial mount / page refresh
  useEffect(() => {
    let cancelled = false;
    async function restore() {
      const stored = getStoredToken();
      if (!stored) {
        setAuthLoading(false);
        return;
      }
      try {
        const res = await authApi.getMe();
        if (!cancelled) {
          setUser(normalizeUser(res?.data?.user));
          setToken(stored);
          await fetchWorkspaceData();
        }
      } catch {
        if (!cancelled) {
          clearSession();
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    }
    restore();
    return () => {
      cancelled = true;
    };
  }, [clearSession, fetchWorkspaceData]);

  const login = async ({ email, password }) => {
    const res = await authApi.login({ email, password });
    const nextToken = res?.data?.token;
    const nextUser = normalizeUser(res?.data?.user);
    setStoredToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    await fetchWorkspaceData();
    return nextUser;
  };

  const register = async ({ name, email, password }) => {
    const res = await authApi.register({ name, email, password });
    const nextToken = res?.data?.token;
    const nextUser = normalizeUser(res?.data?.user);
    setStoredToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    await fetchWorkspaceData();
    return nextUser;
  };

  const logout = () => {
    clearSession();
  };

  const updateUser = async (updates) => {
    const res = await authApi.updateMe(updates);
    const updated = normalizeUser(res?.data?.user);
    setUser(updated);
    return updated;
  };

  const refreshRepositories = async () => {
    setReposLoading(true);
    setReposError('');
    try {
      const res = await repoApi.list();
      const repos = res?.data?.repositories || [];
      setRepositories(repos);
      return repos;
    } catch (err) {
      setReposError(err.message || 'Failed to load repositories.');
      throw err;
    } finally {
      setReposLoading(false);
    }
  };

  const addRepository = async (githubUrl) => {
    const res = await repoApi.add(githubUrl);
    const repo = res?.data?.repository;
    if (repo) {
      setRepositories((prev) => [repo, ...prev]);
      setActiveRepoId(repo._id);
    }
    return repo;
  };

  const startIndexing = async (repoId) => {
    // Optimistically mark indexing in UI while POST /repositories/:id/index runs
    setRepositories((prev) =>
      prev.map((r) => (r._id === repoId ? { ...r, status: 'indexing', errorMessage: '' } : r))
    );
    try {
      const res = await repoApi.index(repoId);
      const updated = res?.data?.repository;
      if (updated) {
        setRepositories((prev) =>
          prev.map((r) => (r._id === repoId ? updated : r))
        );
      }
      return updated;
    } catch (err) {
      // Refresh single repo from backend to capture exact failed status & errorMessage
      try {
        const latest = await repoApi.getById(repoId);
        if (latest?.data?.repository) {
          setRepositories((prev) =>
            prev.map((r) => (r._id === repoId ? latest.data.repository : r))
          );
        }
      } catch {
        // Ignore follow-up fetch errors
      }
      throw err;
    }
  };

  const deleteRepository = async (repoId) => {
    await repoApi.remove(repoId);
    setRepositories((prev) => {
      const next = prev.filter((r) => r._id !== repoId);
      if (activeRepoId === repoId) {
        setActiveRepoId(next[0]?._id || '');
      }
      return next;
    });
    setChatMessages((prev) => {
      const copy = { ...prev };
      delete copy[repoId];
      return copy;
    });
    setChatHistory((prev) =>
      prev.filter((c) => (c.repositoryId?._id || c.repositoryId) !== repoId)
    );
  };

  const loadRepoHistory = useCallback(async (repoId) => {
    if (!repoId) return;
    const res = await chatApi.getRepoHistory(repoId);
    const msgs = res?.data?.messages || [];
    const chats = res?.data?.chats || [];
    setChatMessages((prev) => ({ ...prev, [repoId]: msgs }));
    if (chats[0]?._id) {
      setChatIds((prev) => ({ ...prev, [repoId]: chats[0]._id }));
    }
    const lastWithSources = [...msgs]
      .reverse()
      .find((m) => m.role === 'assistant' && m.sources?.length > 0);
    if (lastWithSources) {
      const idx = msgs.findIndex((m) => m._id === lastWithSources._id);
      const prevUser = idx > 0 ? msgs[idx - 1] : null;
      setSelectedSourceContext({
        repoSlug: res?.data?.repository?.slug || '',
        question: prevUser?.content || '',
        answer: lastWithSources.content,
        sources: lastWithSources.sources,
      });
    }
  }, []);

  const askQuestion = async (repoId, question) => {
    const existingChatId = chatIds[repoId];
    const res = await chatApi.ask({
      repositoryId: repoId,
      question,
      chatId: existingChatId,
    });
    const data = res?.data;
    const assistantWithSources = {
      ...data.assistantMessage,
      sources: data.sources || [],
    };
    setChatIds((prev) => ({ ...prev, [repoId]: data.chatId }));
    setChatMessages((prev) => ({
      ...prev,
      [repoId]: [...(prev[repoId] || []), data.userMessage, assistantWithSources],
    }));

    const repo = repositories.find((r) => r._id === repoId);
    setSelectedSourceContext({
      repoSlug: repo?.slug || '',
      question,
      answer: data.assistantMessage.content,
      sources: data.sources || [],
    });

    // Refresh chat history list in background
    chatApi
      .listHistory()
      .then((histRes) => setChatHistory(histRes?.data?.chats || []))
      .catch(() => {});

    return data;
  };

  return (
    <AppContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token && user),
        authLoading,
        login,
        register,
        logout,
        updateUser,
        repositories,
        reposLoading,
        reposError,
        refreshRepositories,
        activeRepoId,
        setActiveRepoId,
        addRepository,
        startIndexing,
        deleteRepository,
        chatMessages,
        loadRepoHistory,
        askQuestion,
        chatHistory,
        historyLoading,
        selectedSourceContext,
        setSelectedSourceContext,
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
