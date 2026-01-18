import { useQuery } from "@tanstack/react-query";
import { getDashboardData } from "../api/dashboard.api";
import type { DashboardData } from "../interface/dashboard.interface";

export const useGetDashboardData = () => {
    return useQuery<DashboardData>({
        queryKey: ["dashboardData"],
        queryFn: async () => {
            return getDashboardData();
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};
