import { Insights, ReportDetails } from "../types/model.type";

export const mapInsightsWithReportDetails = (
    insightsDocs: Insights[],
    reportDetails: ReportDetails
) => {
    // Build lookup map once
    const testMap = new Map(
        reportDetails.tests.map((test) => [test.testName, test])
    );

    return insightsDocs.map((insightDoc) => ({
        ...insightDoc,
        insights: insightDoc.insights.map((insight) => ({
            ...insight,
            correspondingNumbers: insight.correspondingNumbers?.map((num) => {
                const test = testMap.get(num.testName);

                return {
                    ...num,
                    referenceRange: test?.referenceRange,
                    unit: test?.unit,
                    status: test?.status,
                };
            }),
        })),
    }));
};
