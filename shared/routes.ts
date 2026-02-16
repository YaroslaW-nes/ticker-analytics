import { z } from 'zod';
import { analysisResponseSchema, analyzeRequestSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  analyze: {
    method: 'POST' as const,
    path: '/api/analyze' as const,
    input: analyzeRequestSchema,
    responses: {
      200: analysisResponseSchema,
      400: errorSchemas.validation,
      500: errorSchemas.internal,
    },
  },
};
