import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const destination = location.state?.from || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(destination, { replace: true });
    }
  }, [isAuthenticated, navigate, destination]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const nextErrors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(destination, { replace: true });
    } catch (err) {
      setApiError(err.message || 'Failed to log in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <AuthLayout
        title="Welcome back"
        subtitle="Log in to access your indexed repositories and AI threads."
        footer={
          <p className="font-body text-body-sm text-on-surface-variant">
            Don&apos;t have an account?
            <Link
              to="/register"
              className="font-label text-label-md text-primary hover:underline ml-gutter-xs"
            >
              Create an account
            </Link>
          </p>
        }
      >
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
          {apiError && (
            <div
              role="alert"
              className="rounded bg-error-container/80 border border-error/40 px-gutter-md py-gutter-sm font-body text-body-sm text-on-error-container"
            >
              {apiError}
            </div>
          )}

          <InputField
            label="Email address"
            icon="mail"
            type="email"
            autoComplete="email"
            placeholder="elena@codeatlas.dev"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />

          <InputField
            label="Password"
            labelRight={
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-label text-label-sm text-primary hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            }
            icon="lock"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />

          <Button
            type="submit"
            variant="primary"
            disabled={submitting}
            className="w-full mt-gutter-xs"
          >
            {submitting ? 'Logging In...' : 'Log In'}
          </Button>
        </form>
      </AuthLayout>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Password recovery unavailable"
        footer={
          <Button variant="primary" onClick={() => setForgotOpen(false)}>
            Close
          </Button>
        }
      >
        <p>
          Email-based password reset is not enabled in the current CodeAtlas backend.
          Create a new account or contact your administrator if you lost access.
        </p>
      </Modal>
    </>
  );
}
