import axiosClient from "./axiosClient";
import type { DashboardData } from "../interface/dashboard.interface";

const getDashboardData = async (): Promise<DashboardData> => {
    const response = await axiosClient.get("/dashboard");
    return response.data;
};

export { getDashboardData };
