import { getInsightsByLabReportId, reGenerateFailedInsights } from "@/api/insight.api"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

const useGetInsightByLabReportId = (labReportId: string) => {
    return useQuery({
        queryKey: ['insights', labReportId],
        queryFn: async () => {
            return getInsightsByLabReportId(labReportId);
        }
    })
}


const useReGenerateFailedInsights = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (labReportId: string) => reGenerateFailedInsights(labReportId),
        onSuccess: (_, labReportId) => {
            queryClient.invalidateQueries({ queryKey: ['insights', labReportId] });
            queryClient.invalidateQueries({ queryKey: ["labReports", "status", labReportId] });
        }
    })
}

export { useGetInsightByLabReportId, useReGenerateFailedInsights }