import type { User } from "../interface/user.interface";
import axiosClient from "./axiosClient";

const loginUser = async (email: string, password: string): Promise<User> => {
    const response = await axiosClient.post<User>("/users/login", { email, password });
    return response.data;
}

const registerUser = async (user: User): Promise<User> => {
    const response = await axiosClient.post<User>("/users", user);
    return response.data;
}

const getUserProfile = async (): Promise<User> => {
    const response = await axiosClient.get<User>("/users");
    return response.data;
}

export { loginUser, getUserProfile, registerUser };