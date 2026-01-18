import { getDashboardData } from "../services/dashboard.service";

const getDashboardDataController = async (req: any, res: any) => {
    try {
        const userId = req.user.id;
        const dashboardData = await getDashboardData(userId);
        return res
            .status(200)
            .json({
                success: true,
                message: "Dashboard data fetched successfully",
                data: dashboardData,
            });
    } catch (error) {
        console.error("Error fetching dashboard data", error);
        return res
            .status(500)
            .json({
                success: false,
                message: "Failed to fetch dashboard data",
                data: null,
            });
    }
};

export { getDashboardDataController };
