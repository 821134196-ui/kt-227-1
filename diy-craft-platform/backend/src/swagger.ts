import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './config';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DIY Craft Platform API',
      version: '1.0.0',
      description: '手工DIY课程与材料包商城 - API文档',
    },
    servers: [
      {
        url: `http://localhost:${config.port}/api`,
        description: '开发服务器',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: [
    `${__dirname}/modules/**/routes/*.{ts,js}`,
    `${__dirname}/modules/**/controllers/*.{ts,js}`,
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
