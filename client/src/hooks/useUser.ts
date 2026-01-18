import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserProfile, loginUser, registerUser } from "../api/user.api";
import type { User, UserLoginPayload } from "../interface/user.interface";
import { useNavigate } from "react-router-dom";

export const useLoginUser = () => {
    const navigate = useNavigate();
    // Hook logic here
    return useMutation({
        mutationFn: (vars: UserLoginPayload) => loginUser(vars.email, vars.password),
        onSuccess: (data) => {
            console.log("User logged in: ---", data);
            localStorage.setItem("token", data.token);
            navigate("/dashboard");
        },
        onError: (error) => {
            console.error("Login failed:", error);
        }
    })
};

export const useRegisterUser = () => {
    const navigate = useNavigate();
    // Hook logic here
    return useMutation({
        mutationFn: (vars: any) => registerUser(vars),
        onSuccess: (data) => {
            console.log("User registered: ---", data);
            // localStorage.setItem("token", data.token);
            navigate("/login");
        },
        onError: (error) => {
            console.error("Registration failed:", error);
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
                return cachedUser;
            }
            const userProfile = await getUserProfile();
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

        // 2️⃣ Clear ALL React Query cache
        queryClient.clear();

        // 3️⃣ Redirect to login
        window.location.href = '/login';
        // or navigate('/login')
    };

    return logout;
};