import express from 'express';
import { config } from './config/config';
import { connectToDatabase } from './config/mongoose.config';
import userRouteV1 from './routes/v1/user.route';
import prescriptionRouteV1 from './routes/v1/prescription.route';
import labReportRouteV1 from './routes/v1/labreport.route';
import { LoincMapper } from './utils/loinc.util';

const app = express();
connectToDatabase();

// Global LOINC mapper
export const loincMapper = new LoincMapper();

(async () => {
  // load the CSV only once at startup
  await loincMapper.loadCSV("data/Loinc.csv");

  app.use(express.json());

  // routes
  app.use('/api/v1/users', userRouteV1);
  app.use('/api/v1/prescriptions', prescriptionRouteV1);
  app.use('/api/v1/labreports', labReportRouteV1);

  app.listen(config.port, () => {
    console.log(`🚀 Server running on port ${config.port}`);
  });
})();
