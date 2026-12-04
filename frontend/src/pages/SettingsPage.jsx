import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';

export function SettingsPage() {
  const { user, updateUser } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [username, setUsername] = useState(user.username);
  const [errors, setErrors] = useState({});
  const [savedNotice, setSavedNotice] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = 'Full name cannot be empty.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!username.trim()) nextErrors.username = 'GitHub username cannot be empty.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      updateUser({ name: name.trim(), email: email.trim(), username: username.trim() });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    }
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
                {user.initials}
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {user.name}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {user.role} •{' '}
                  <code className="font-mono text-mono-sm text-primary">
                    @{user.username}
                  </code>
                </p>
              </div>
            </div>
            <Badge status="Public" showDot={false} className="self-start sm:self-auto">
              GitHub Connected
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
                  Profile updated
                </span>
              )}
            </div>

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
                onChange={(e) => setUsername(e.target.value)}
                inputClassName="font-mono text-mono-md"
                error={errors.username}
              />

              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-on-surface">
                  Workspace Plan
                </span>
                <input
                  type="text"
                  value={user.plan}
                  disabled
                  className="w-full rounded bg-surface-container-low border border-outline-variant/60 px-gutter-md py-gutter-sm font-body text-body-md text-on-surface-variant opacity-80 cursor-not-allowed"
                />
              </label>

              <div className="md:col-span-2 flex justify-end pt-gutter-sm">
                <Button type="submit" variant="primary" className="px-gutter-lg">
                  Save Changes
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
            <Button variant="destructive" onClick={() => navigate('/login')}>
              Log Out
            </Button>
          </>
        }
      >
        <p>You will be returned to the login screen.</p>
      </Modal>
    </AppShell>
  );
}
