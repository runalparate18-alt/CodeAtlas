import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { Modal } from '../components/ui/Modal';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      navigate('/dashboard');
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
                onClick={() => {
                  setResetSent(false);
                  setResetEmail(email);
                  setForgotOpen(true);
                }}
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

          <Button type="submit" variant="primary" className="w-full mt-gutter-xs">
            Log In
          </Button>
        </form>
      </AuthLayout>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        footer={
          <>
            <Button variant="tertiary" onClick={() => setForgotOpen(false)}>
              Close
            </Button>
            {!resetSent && (
              <Button
                variant="primary"
                onClick={() => {
                  if (resetEmail.trim()) setResetSent(true);
                }}
              >
                Send Reset Link
              </Button>
            )}
          </>
        }
      >
        {resetSent ? (
          <p className="text-success">
            If an account exists for <span className="font-mono">{resetEmail}</span>, a
            password reset link has been simulated.
          </p>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            <p>Enter your account email and we will send password recovery instructions.</p>
            <InputField
              label="Account email"
              icon="mail"
              type="email"
              placeholder="elena@codeatlas.dev"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />
          </div>
        )}
      </Modal>
    </>
  );
}
