export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'School Management Platform API',
    version: '0.1.0',
    description: 'Multi-tenant school management and business intelligence API.'
  },
  servers: [{ url: '/api/v1' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    }
  },
  paths: {
    '/health': {
      get: { summary: 'Service health check', responses: { 200: { description: 'Healthy service' } } }
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate a user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: { email: { type: 'string' }, password: { type: 'string' } }
              }
            }
          }
        },
        responses: { 200: { description: 'Authenticated session' }, 401: { description: 'Invalid credentials' } }
      }
    },
    '/auth/me': {
      get: {
        summary: 'Get current user',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Current user' } }
      }
    },
    '/analytics/overview': {
      get: {
        summary: 'Get school dashboard metrics',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Dashboard metrics' } }
      }
    },
    '/analytics/risks': {
      get: {
        summary: 'Get early warning alerts',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Risk alerts' } }
      }
    }
  }
};
