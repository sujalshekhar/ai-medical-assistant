import { getLabReportById } from "../repositories/labreport.repository";
import { updateReportDetailsRepository } from "../repositories/reportdetails.repository";
import { ReportDetails } from "../types/model.type";
import { calculateStatus, resolveFinalStatus } from "../utils";
import { markLabReportAsReviewedService } from "./labreport.service";


const updateReportDetailsService = async (userId: string, reportTypeId: string, updateData: Partial<ReportDetails>) => {
    const data = updateData.tests?.map(test => {
        test.status = resolveFinalStatus({
            llmStatus: test.status,
            calculatedStatus: calculateStatus(test.value, test.referenceRange, test.testName),
            isCriticalDeterministic: false,
        });
        return test;
    })
    console.log("Data:", data);
    const updatedReportDetails: ReportDetails = await updateReportDetailsRepository(reportTypeId, { ...updateData, tests: data });
    console.log("Report details updated in DB:", updatedReportDetails);
    const labReport = await getLabReportById(updatedReportDetails.reportId!.toString());
    if (!labReport) {
        throw new Error("Lab report not found");
    }
    await markLabReportAsReviewedService(userId, labReport._id!.toString());
    return updatedReportDetails;
}

export { updateReportDetailsService };