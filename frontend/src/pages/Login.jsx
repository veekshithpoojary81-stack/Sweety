import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    CircleAlert
} from 'lucide-react';

import { AuthContext } from '../context/authContext.js';
import AuthLayout from '../components/AuthLayout';

export default function Login() {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        setError('');
        setLoading(true);

        try {
            await login(email.trim(), password);
            navigate('/dashboard', { replace: true });
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to sign in. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="auth-heading">
                <span className="auth-eyebrow">
                    YOUR PERSONAL DASHBOARD
                </span>

                <h2>Welcome back</h2>

                <p>
                    Sign in to continue tracking your glucose.
                </p>
            </div>

            {error && (
                <div className="auth-error" role="alert">
                    <CircleAlert size={18} />
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
                <div className="auth-field">
                    <label htmlFor="email">
                        Email address
                    </label>

                    <div className="auth-input-wrapper">
                        <Mail size={19} />

                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            maxLength={255}
                            required
                        />
                    </div>
                </div>

                <div className="auth-field">
                    <label htmlFor="password">
                        Password
                    </label>

                    <div className="auth-input-wrapper">
                        <LockKeyhole size={19} />

                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            aria-label={
                                showPassword
                                    ? 'Hide password'
                                    : 'Show password'
                            }
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                        >
                            {showPassword
                                ? <EyeOff size={19} />
                                : <Eye size={19} />}
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    className="auth-submit"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <LoaderCircle
                                size={20}
                                className="auth-spinner"
                            />
                            Signing in...
                        </>
                    ) : (
                        <>
                            Sign in
                            <ArrowRight size={20} />
                        </>
                    )}
                </button>
            </form>

            <p className="auth-footer">
                Don't have an account?{' '}
                <Link to="/register">Create account</Link>
            </p>
        </AuthLayout>
    );
}