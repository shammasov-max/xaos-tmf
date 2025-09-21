import { z } from 'zod';

// Common schemas
export const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20)
});

// Authentication schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().optional()
});

// Project schemas
export const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(255, 'Project name too long'),
  description: z.string().optional()
});

export const updateProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(255, 'Project name too long').optional(),
  description: z.string().optional()
});

export const projectParamsSchema = z.object({
  id: z.coerce.number().positive('Invalid project ID')
});

export const projectsQuerySchema = paginationSchema.extend({
  search: z.string().optional()
});

// Spreadsheet schemas
export const columnConfigSchema = z.object({
  name: z.string().min(1, 'Column name is required'),
  type: z.enum(['text', 'number', 'date', 'boolean', 'formula']),
  required: z.boolean().default(false),
  defaultValue: z.any().optional()
});

export const spreadsheetSchemaConfigSchema = z.object({
  columns: z.array(columnConfigSchema).min(1, 'At least one column is required').max(10, 'Maximum 10 columns allowed')
});

export const createSpreadsheetSchema = z.object({
  name: z.string().min(1, 'Spreadsheet name is required').max(255, 'Spreadsheet name too long'),
  projectId: z.number().positive('Invalid project ID'),
  schemaConfig: spreadsheetSchemaConfigSchema
});

export const updateSpreadsheetSchema = z.object({
  name: z.string().min(1, 'Spreadsheet name is required').max(255, 'Spreadsheet name too long').optional(),
  schemaConfig: spreadsheetSchemaConfigSchema.optional()
});

export const spreadsheetParamsSchema = z.object({
  id: z.coerce.number().positive('Invalid spreadsheet ID')
});

export const spreadsheetDataItemSchema = z.object({
  rowIndex: z.number().min(0, 'Row index must be non-negative'),
  columnName: z.string().min(1, 'Column name is required'),
  value: z.string().optional(),
  formula: z.string().optional()
});

export const spreadsheetDataSchema = z.object({
  data: z.array(spreadsheetDataItemSchema).max(1000, 'Maximum 1000 data items allowed')
});

export const spreadsheetsQuerySchema = paginationSchema.extend({
  projectId: z.coerce.number().positive().optional()
});

// Node schemas
export const nodeInputSchema = z.object({
  type: z.string().min(1, 'Input type is required'),
  required: z.boolean().default(false)
});

export const nodeOutputSchema = z.object({
  type: z.string().min(1, 'Output type is required')
});

export const nodeConfigurationSchema = z.object({
  type: z.string().min(1, 'Configuration type is required'),
  name: z.string().min(1, 'Configuration name is required'),
  inputs: z.record(z.string(), nodeInputSchema),
  outputs: z.record(z.string(), nodeOutputSchema)
}).passthrough(); // Allow additional properties for type-specific configurations

export const createNodeSchema = z.object({
  projectId: z.number().positive('Invalid project ID'),
  name: z.string().min(1, 'Node name is required').max(255, 'Node name too long'),
  nodeType: z.enum(['data_processing', 'api_call', 'conditional']),
  configuration: nodeConfigurationSchema,
  positionX: z.number().default(0),
  positionY: z.number().default(0)
});

export const updateNodeSchema = z.object({
  name: z.string().min(1, 'Node name is required').max(255, 'Node name too long').optional(),
  nodeType: z.enum(['data_processing', 'api_call', 'conditional']).optional(),
  configuration: nodeConfigurationSchema.optional(),
  positionX: z.number().optional(),
  positionY: z.number().optional()
});

export const nodeParamsSchema = z.object({
  id: z.coerce.number().positive('Invalid node ID')
});

export const nodesQuerySchema = paginationSchema.extend({
  projectId: z.coerce.number().positive().optional(),
  nodeType: z.enum(['data_processing', 'api_call', 'conditional']).optional()
});

// Connection schemas
export const createConnectionSchema = z.object({
  projectId: z.number().positive('Invalid project ID'),
  sourceNodeId: z.number().positive('Invalid source node ID'),
  targetNodeId: z.number().positive('Invalid target node ID'),
  sourcePort: z.string().min(1, 'Source port is required'),
  targetPort: z.string().min(1, 'Target port is required')
});

export const connectionParamsSchema = z.object({
  id: z.coerce.number().positive('Invalid connection ID')
});

// Validation helper function
export const validateSchema = <T>(schema: z.ZodSchema<T>, data: unknown): T => {
  const result = schema.safeParse(data);
  if (!result.success) {
    const error = new Error('Validation failed');
    (error as any).validation = result.error.issues;
    (error as any).statusCode = 400;
    throw error;
  }
  return result.data;
};

// Validation middleware for Fastify
export const validationErrorHandler = (error: any) => {
  if (error.validation) {
    return {
      statusCode: 400,
      error: 'Bad Request',
      message: 'Validation failed',
      details: error.validation
    };
  }
  throw error;
};