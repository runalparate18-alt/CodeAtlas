import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';

export function SettingsPage() {
  const { user, updateUser, logout } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [username, setUsername] = useState(user?.githubUsername || '');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setUsername(user.githubUsername || '');
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setApiError('');
    const nextErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      await updateUser({
        name: name.trim(),
        email: email.trim(),
        githubUsername: username.trim(),
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setApiError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <AppShell>
      <main className="flex-1 min-w-0">
        <div className="max-w-4xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-xl">
          <header className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Settings
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Manage your developer profile, account details, and active session.
            </p>
          </header>

          {/* User Profile Card */}
          <section className="bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <div className="w-14 h-14 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-headline text-headline-sm shrink-0">
                {user?.initials || 'CA'}
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {user?.name}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {user?.role || 'Developer'}
                  {user?.githubUsername ? (
                    <>
                      {' '}
                      •{' '}
                      <code className="font-mono text-mono-sm text-primary">
                        @{user.githubUsername}
                      </code>
                    </>
                  ) : null}
                </p>
              </div>
            </div>
            <Badge status="Public" showDot={false} className="self-start sm:self-auto">
              Session Active
            </Badge>
          </section>

          {/* Account Information */}
          <section className="bg-surface-container border border-outline-variant/60 rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Account Information
              </h2>
              {savedNotice && (
                <span className="font-label text-label-sm text-success">
                  Profile updated in MongoDB
                </span>
              )}
            </div>

            {apiError && (
              <div
                role="alert"
                className="rounded bg-error-container/80 border border-error/40 px-gutter-md py-gutter-sm font-body text-body-sm text-on-error-container"
              >
                {apiError}
              </div>
            )}

            <form
              onSubmit={handleSave}
              noValidate
              className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
            >
              <InputField
                label="Full name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />

              <InputField
                label="Email address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />

              <InputField
                label="GitHub Username"
                type="text"
                value={username}
                placeholder="your-github-handle"
                onChange={(e) => setUsername(e.target.value)}
                inputClassName="font-mono text-mono-md"
              />

              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-on-surface">
                  Workspace Plan
                </span>
                <input
                  type="text"
                  value={user?.plan || 'Pro Developer (Unlimited Repos)'}
                  disabled
                  className="w-full rounded bg-surface-container-low border border-outline-variant/60 px-gutter-md py-gutter-sm font-body text-body-md text-on-surface-variant opacity-80 cursor-not-allowed"
                />
              </label>

              <div className="md:col-span-2 flex justify-end pt-gutter-sm">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={saving}
                  className="px-gutter-lg"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </section>

          {/* Session / Logout */}
          <section className="bg-surface-container border border-error/40 rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-on-surface">Session</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Sign out of your CodeAtlas account on this device.
              </p>
            </div>
            <Button
              variant="destructive"
              onClick={() => setLogoutModalOpen(true)}
              className="self-start sm:self-auto"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                logout
              </span>
              <span>Log Out</span>
            </Button>
          </section>
        </div>
      </main>

      <Modal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Sign out of CodeAtlas?"
        footer={
          <>
            <Button variant="tertiary" onClick={() => setLogoutModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleLogout}>
              Log Out
            </Button>
          </>
        }
      >
        <p>Your JWT session will be cleared and you will return to the login screen.</p>
      </Modal>
    </AppShell>
  );
}
