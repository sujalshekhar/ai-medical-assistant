import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserProfile, loginUser, registerUser } from "../api/user.api";
import type { User, UserLoginPayload } from "../interface/user.interface";
import { useNavigate } from "react-router-dom";
import * as Sentry from "@sentry/react";

export const useLoginUser = () => {
    const navigate = useNavigate();
    // Hook logic here
    return useMutation({
        mutationFn: (vars: UserLoginPayload) => loginUser(vars.email, vars.password),
        onSuccess: (data, vars) => {
            Sentry.setUser({ email: vars.email });
            Sentry.captureMessage("User logged in", "info");
            localStorage.setItem("token", data.token);
            navigate("/dashboard");
        },
        onError: (error, vars) => {
            Sentry.captureException(error, {
                extra: { email: vars.email }
            });
        }
    })
};

export const useRegisterUser = () => {
    const navigate = useNavigate();
    return useMutation({
        mutationFn: (vars: any) => registerUser(vars),
        onSuccess: () => {
            Sentry.captureMessage("User registered", "info");
            navigate("/login");
        },
        onError: (error) => {
            Sentry.captureException(error);
        }
    })
}

export const useGetUserProfile = () => {
    const queryClient = useQueryClient();
    return useQuery({
        queryKey: ["userProfile"],
        queryFn: async () => {
            const cachedUser = queryClient.getQueryData<User>(["userProfile"]);
            if (cachedUser) {
                Sentry.setUser({ email: cachedUser.email, id: cachedUser._id });
                return cachedUser;
            }
            const userProfile = await getUserProfile();
            if (userProfile) {
                Sentry.setUser({ email: userProfile.email, id: userProfile._id });
            }
            return userProfile;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: false,
    })
}

export const useLogout = () => {
    const queryClient = useQueryClient();

    const logout = () => {
        // 1️⃣ Remove auth token
        localStorage.removeItem('token');
        Sentry.setUser(null);

        // 2️⃣ Clear ALL React Query cache
        queryClient.clear();

        // 3️⃣ Redirect to login
        window.location.href = '/login';
        // or navigate('/login')
    };

    return logout;
};