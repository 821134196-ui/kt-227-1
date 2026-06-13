import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { config } from './config';
import { errorMiddleware, notFoundMiddleware } from './common/middleware/error.middleware';
import userRoutes from './modules/user/routes';
import courseRoutes from './modules/course/routes';
import materialRoutes from './modules/material/routes';
import orderRoutes from './modules/order/routes';
import communityRoutes from './modules/community/routes';
import statsRoutes from './modules/stats/routes';
import { swaggerSpec } from './swagger';

const app = express();

app.use(helmet());
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/stats', statsRoutes);

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
