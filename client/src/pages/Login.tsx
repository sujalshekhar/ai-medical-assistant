import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { useLoginUser } from "../hooks/useUser";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { loginSchema, type LoginSchemaType } from "../lib/validation";
import { Alert } from "@mui/material";
import './Auth.scss';

const Login = () => {
  const loginMutation = useLoginUser();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginSchemaType) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="auth-page">
      {/* Visual Side */}
      <div className="auth-visual">
        <div className="visual-content">
          <div className="brand-logo">MedInsight</div>
          <h1 className="hero-text">Your Personal<br />AI Health Assistant</h1>
          <ul className="feature-list">
            <li>
              <span className="icon">✓</span>
              <span>Instant Lab Report Analysis</span>
            </li>
            <li>
              <span className="icon">✓</span>
              <span>Secure & Private Storage</span>
            </li>
            <li>
              <span className="icon">✓</span>
              <span>Easy-to-understand Insights</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Form Side */}
      <div className="auth-form-container">
        <div className="form-wrapper">
          <div className="form-header">
            <h2>Welcome back</h2>
            <p className="sub-text">Please enter your details to sign in.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            {loginMutation.isError && (
              <Alert severity="error" className="mb-4">
                {(loginMutation.error as any).response?.data?.message || loginMutation.error.message}
              </Alert>
            )}
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-sm text-red-500 mt-1">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full btn-primary" disabled={loginMutation.isPending || isSubmitting}>
              {loginMutation.isPending || isSubmitting ? "Signing in..." : "Sign in"}
            </Button>

            <div className="form-footer">
              <span className="text-muted">Don't have an account?</span>
              <Link to="/signup" className="link-primary">Sign up for free</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
