import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { useRegisterUser } from "@/hooks/useUser";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { signupSchema, type SignupSchemaType } from "../lib/validation";
import { Alert } from "@mui/material";
import './Auth.scss';

const AuthVisual = () => (
    <div className="auth-visual">
        <div className="visual-content">
            <div className="brand-logo">MedInsight</div>
            <h1 className="hero-text">Join the Future of<br />Personal Health</h1>
            <ul className="feature-list">
                <li>
                    <span className="icon">✓</span>
                    <span>Smart Health Monitoring</span>
                </li>
                <li>
                    <span className="icon">✓</span>
                    <span>AI-Driven Report Insights</span>
                </li>
                <li>
                    <span className="icon">✓</span>
                    <span>Secure Cloud Storage</span>
                </li>
            </ul>
        </div>
    </div>
);

const FormHeader = () => (
    <div className="form-header">
        <h2>Create an account</h2>
        <p className="sub-text">Enter your details to get started.</p>
    </div>
);

const SignupForm = () => {
    const registerUser = useRegisterUser();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignupSchemaType>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            password: "",
        },
    });

    const onSubmit = (data: SignupSchemaType) => {
        registerUser.mutate(data);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            {registerUser.isError && (
                <Alert severity="error" className="mb-4">
                    {(registerUser.error as any).response?.data?.message || registerUser.error.message}
                </Alert>
            )}
            <div className="flex gap-4">
                <div className="form-group flex-1">
                    <label htmlFor="firstName">First name</label>
                    <Input
                        id="firstName"
                        type="text"
                        placeholder="John"
                        {...register("firstName")}
                    />
                    {errors.firstName && (
                        <p className="text-sm text-red-500 mt-1">{errors.firstName.message}</p>
                    )}
                </div>
                <div className="form-group flex-1">
                    <label htmlFor="lastName">Last name</label>
                    <Input
                        id="lastName"
                        type="text"
                        placeholder="Doe"
                        {...register("lastName")}
                    />
                    {errors.lastName && (
                        <p className="text-sm text-red-500 mt-1">{errors.lastName.message}</p>
                    )}
                </div>
            </div>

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
                    placeholder="Create a password"
                    {...register("password")}
                />
                {errors.password && (
                    <p className="text-sm text-red-500 mt-1">{errors.password.message}</p>
                )}
            </div>

            <Button type="submit" className="w-full btn-primary" disabled={registerUser.isPending || isSubmitting}>
                {registerUser.isPending || isSubmitting ? "Creating account..." : "Create account"}
            </Button>

            <div className="form-footer">
                <span className="text-muted">Already have an account?</span>
                <Link to="/login" className="link-primary">Sign in</Link>
            </div>
        </form>
    );
};

const Signup = () => {
    return (
        <div className="auth-page">
            <AuthVisual />
            <div className="auth-form-container">
                <div className="form-wrapper">
                    <FormHeader />
                    <SignupForm />
                </div>
            </div>
        </div>
    );
};

export default Signup;
