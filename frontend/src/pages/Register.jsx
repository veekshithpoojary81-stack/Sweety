import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
    UserRound,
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

export default function Register() {
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        setError('');

        if (!name.trim()) {
            setError('Please enter your full name');
            return;
        }

        if (password.length < 8) {
            setError('Password must contain at least 8 characters');
            return;
        }

        if (new TextEncoder().encode(password).length > 72) {
            setError('Password must not exceed 72 bytes');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            await register(name.trim(), email.trim(), password);
            navigate('/login', { replace: true });
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="auth-heading">
                <span className="auth-eyebrow">
                    GET STARTED WITH SWEETY
                </span>

                <h2>Create your account</h2>

                <p>
                    Start keeping track of your daily readings.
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
                    <label htmlFor="name">Full name</label>

                    <div className="auth-input-wrapper">
                        <UserRound size={19} />

                        <input
                            id="name"
                            type="text"
                            placeholder="Enter your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            autoComplete="name"
                            maxLength={100}
                            required
                        />
                    </div>
                </div>

                <div className="auth-field">
                    <label htmlFor="email">Email address</label>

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
                    <label htmlFor="password">Password</label>

                    <div className="auth-input-wrapper">
                        <LockKeyhole size={19} />

                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Minimum 8 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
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

                <div className="auth-field">
                    <label htmlFor="confirmPassword">
                        Confirm password
                    </label>

                    <div className="auth-input-wrapper">
                        <LockKeyhole size={19} />

                        <input
                            id="confirmPassword"
                            type={showConfirm ? 'text' : 'password'}
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(e.target.value)
                            }
                            autoComplete="new-password"
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            aria-label={
                                showConfirm
                                    ? 'Hide confirmation'
                                    : 'Show confirmation'
                            }
                            onClick={() =>
                                setShowConfirm(!showConfirm)
                            }
                        >
                            {showConfirm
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
                            Creating account...
                        </>
                    ) : (
                        <>
                            Create account
                            <ArrowRight size={20} />
                        </>
                    )}
                </button>
            </form>

            <p className="auth-footer">
                Already have an account?{' '}
                <Link to="/login">Sign in</Link>
            </p>
        </AuthLayout>
    );
}