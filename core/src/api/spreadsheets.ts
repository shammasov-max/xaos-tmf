import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import {
  createSpreadsheetSchema,
  updateSpreadsheetSchema,
  spreadsheetParamsSchema,
  spreadsheetsQuerySchema,
  spreadsheetDataSchema,
  validateSchema
} from '../utils/validation';
import {
  CreateSpreadsheetRequest,
  UpdateSpreadsheetRequest,
  SpreadsheetResponse,
  SpreadsheetDataRequest,
  SpreadsheetDataResponse,
  ApiResponse,
  PaginatedResponse,
  SpreadsheetsQueryParams
} from '../types/api';
import prisma from '../database/client';

export async function spreadsheetsRoutes(fastify: FastifyInstance) {
  // GET /api/spreadsheets
  fastify.get<{
    Querystring: SpreadsheetsQueryParams;
  }>('/', async (request: FastifyRequest<{ Querystring: SpreadsheetsQueryParams }>, reply: FastifyReply) => {
    try {
      const { page, limit, projectId } = validateSchema(spreadsheetsQuerySchema, request.query);

      // Build where clause
      const where = projectId ? { project_id: projectId } : {};

      // Get total count for pagination
      const total = await prisma.spreadsheets.count({ where });

      // Get spreadsheets with pagination
      const spreadsheets = await prisma.spreadsheets.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          name: true,
          project_id: true,
          schema_config: true,
          created_at: true,
          updated_at: true
        }
      });

      const spreadsheetResponses: SpreadsheetResponse[] = spreadsheets.map(spreadsheet => ({
        id: spreadsheet.id,
        name: spreadsheet.name,
        projectId: spreadsheet.project_id,
        schemaConfig: spreadsheet.schema_config as any,
        createdAt: spreadsheet.created_at.toISOString(),
        updatedAt: spreadsheet.updated_at.toISOString()
      }));

      const response: PaginatedResponse<SpreadsheetResponse> = {
        success: true,
        data: spreadsheetResponses,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };

      return reply.send(response);
    } catch (error: any) {
      if (error.statusCode) {
        return reply.status(error.statusCode).send({
          success: false,
          error: error.message,
          details: error.validation
        } as ApiResponse);
      }

      fastify.log.error('Get spreadsheets error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching spreadsheets'
      } as ApiResponse);
    }
  });

  // POST /api/spreadsheets
  fastify.post<{
    Body: CreateSpreadsheetRequest;
  }>('/', async (request: FastifyRequest<{ Body: CreateSpreadsheetRequest }>, reply: FastifyReply) => {
    try {
      const { name, projectId, schemaConfig } = validateSchema(createSpreadsheetSchema, request.body);

      // Verify project exists
      const project = await prisma.projects.findUnique({
        where: { id: projectId }
      });

      if (!project) {
        return reply.status(404).send({
          success: false,
          error: 'Project not found'
        } as ApiResponse);
      }

      const spreadsheet = await prisma.spreadsheets.create({
        data: {
          name,
          project_id: projectId,
          schema_config: schemaConfig as any
        },
        select: {
          id: true,
          name: true,
          project_id: true,
          schema_config: true,
          created_at: true,
          updated_at: true
        }
      });

      const spreadsheetResponse: SpreadsheetResponse = {
        id: spreadsheet.id,
        name: spreadsheet.name,
        projectId: spreadsheet.project_id,
        schemaConfig: spreadsheet.schema_config as any,
        createdAt: spreadsheet.created_at.toISOString(),
        updatedAt: spreadsheet.updated_at.toISOString()
      };

      const response: ApiResponse<SpreadsheetResponse> = {
        success: true,
        data: spreadsheetResponse
      };

      return reply.status(201).send(response);
    } catch (error: any) {
      if (error.statusCode) {
        return reply.status(error.statusCode).send({
          success: false,
          error: error.message,
          details: error.validation
        } as ApiResponse);
      }

      fastify.log.error('Create spreadsheet error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while creating spreadsheet'
      } as ApiResponse);
    }
  });

  // GET /api/spreadsheets/:id
  fastify.get<{
    Params: { id: string };
  }>('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(spreadsheetParamsSchema, request.params);

      const spreadsheet = await prisma.spreadsheets.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          project_id: true,
          schema_config: true,
          created_at: true,
          updated_at: true
        }
      });

      if (!spreadsheet) {
        return reply.status(404).send({
          success: false,
          error: 'Spreadsheet not found'
        } as ApiResponse);
      }

      const spreadsheetResponse: SpreadsheetResponse = {
        id: spreadsheet.id,
        name: spreadsheet.name,
        projectId: spreadsheet.project_id,
        schemaConfig: spreadsheet.schema_config as any,
        createdAt: spreadsheet.created_at.toISOString(),
        updatedAt: spreadsheet.updated_at.toISOString()
      };

      const response: ApiResponse<SpreadsheetResponse> = {
        success: true,
        data: spreadsheetResponse
      };

      return reply.send(response);
    } catch (error: any) {
      if (error.statusCode) {
        return reply.status(error.statusCode).send({
          success: false,
          error: error.message,
          details: error.validation
        } as ApiResponse);
      }

      fastify.log.error('Get spreadsheet error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching spreadsheet'
      } as ApiResponse);
    }
  });

  // PUT /api/spreadsheets/:id
  fastify.put<{
    Params: { id: string };
    Body: UpdateSpreadsheetRequest;
  }>('/:id', async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateSpreadsheetRequest }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(spreadsheetParamsSchema, request.params);
      const updateData = validateSchema(updateSpreadsheetSchema, request.body);

      // Check if spreadsheet exists
      const existingSpreadsheet = await prisma.spreadsheets.findUnique({
        where: { id }
      });

      if (!existingSpreadsheet) {
        return reply.status(404).send({
          success: false,
          error: 'Spreadsheet not found'
        } as ApiResponse);
      }

      const spreadsheet = await prisma.spreadsheets.update({
        where: { id },
        data: {
          ...updateData,
          schema_config: updateData.schemaConfig as any,
          updated_at: new Date()
        },
        select: {
          id: true,
          name: true,
          project_id: true,
          schema_config: true,
          created_at: true,
          updated_at: true
        }
      });

      const spreadsheetResponse: SpreadsheetResponse = {
        id: spreadsheet.id,
        name: spreadsheet.name,
        projectId: spreadsheet.project_id,
        schemaConfig: spreadsheet.schema_config as any,
        createdAt: spreadsheet.created_at.toISOString(),
        updatedAt: spreadsheet.updated_at.toISOString()
      };

      const response: ApiResponse<SpreadsheetResponse> = {
        success: true,
        data: spreadsheetResponse
      };

      return reply.send(response);
    } catch (error: any) {
      if (error.statusCode) {
        return reply.status(error.statusCode).send({
          success: false,
          error: error.message,
          details: error.validation
        } as ApiResponse);
      }

      fastify.log.error('Update spreadsheet error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while updating spreadsheet'
      } as ApiResponse);
    }
  });

  // DELETE /api/spreadsheets/:id
  fastify.delete<{
    Params: { id: string };
  }>('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(spreadsheetParamsSchema, request.params);

      // Check if spreadsheet exists
      const existingSpreadsheet = await prisma.spreadsheets.findUnique({
        where: { id }
      });

      if (!existingSpreadsheet) {
        return reply.status(404).send({
          success: false,
          error: 'Spreadsheet not found'
        } as ApiResponse);
      }

      await prisma.spreadsheets.delete({
        where: { id }
      });

      const response: ApiResponse = {
        success: true,
        message: 'Spreadsheet deleted successfully'
      };

      return reply.send(response);
    } catch (error: any) {
      if (error.statusCode) {
        return reply.status(error.statusCode).send({
          success: false,
          error: error.message,
          details: error.validation
        } as ApiResponse);
      }

      fastify.log.error('Delete spreadsheet error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while deleting spreadsheet'
      } as ApiResponse);
    }
  });

  // GET /api/spreadsheets/:id/data
  fastify.get<{
    Params: { id: string };
  }>('/:id/data', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(spreadsheetParamsSchema, request.params);

      // Verify spreadsheet exists
      const spreadsheet = await prisma.spreadsheets.findUnique({
        where: { id }
      });

      if (!spreadsheet) {
        return reply.status(404).send({
          success: false,
          error: 'Spreadsheet not found'
        } as ApiResponse);
      }

      const data = await prisma.spreadsheet_data.findMany({
        where: { spreadsheet_id: id },
        orderBy: [
          { row_index: 'asc' },
          { column_name: 'asc' }
        ],
        select: {
          id: true,
          spreadsheet_id: true,
          row_index: true,
          column_name: true,
          value: true,
          formula: true,
          created_at: true,
          updated_at: true
        }
      });

      const dataResponses: SpreadsheetDataResponse[] = data.map(item => ({
        id: item.id,
        spreadsheetId: item.spreadsheet_id,
        rowIndex: item.row_index,
        columnName: item.column_name,
        value: item.value || undefined,
        formula: item.formula || undefined,
        createdAt: item.created_at.toISOString(),
        updatedAt: item.updated_at.toISOString()
      }));

      const response: ApiResponse<SpreadsheetDataResponse[]> = {
        success: true,
        data: dataResponses
      };

      return reply.send(response);
    } catch (error: any) {
      if (error.statusCode) {
        return reply.status(error.statusCode).send({
          success: false,
          error: error.message,
          details: error.validation
        } as ApiResponse);
      }

      fastify.log.error('Get spreadsheet data error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching spreadsheet data'
      } as ApiResponse);
    }
  });

  // PUT /api/spreadsheets/:id/data
  fastify.put<{
    Params: { id: string };
    Body: SpreadsheetDataRequest;
  }>('/:id/data', async (request: FastifyRequest<{ Params: { id: string }; Body: SpreadsheetDataRequest }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(spreadsheetParamsSchema, request.params);
      const { data } = validateSchema(spreadsheetDataSchema, request.body);

      // Verify spreadsheet exists
      const spreadsheet = await prisma.spreadsheets.findUnique({
        where: { id }
      });

      if (!spreadsheet) {
        return reply.status(404).send({
          success: false,
          error: 'Spreadsheet not found'
        } as ApiResponse);
      }

      // Use transaction to update all data
      const result = await prisma.$transaction(async (tx) => {
        const updatedData = [];

        for (const item of data) {
          const updated = await tx.spreadsheet_data.upsert({
            where: {
              spreadsheet_id_row_index_column_name: {
                spreadsheet_id: id,
                row_index: item.rowIndex,
                column_name: item.columnName
              }
            },
            update: {
              value: item.value || null,
              formula: item.formula || null,
              updated_at: new Date()
            },
            create: {
              spreadsheet_id: id,
              row_index: item.rowIndex,
              column_name: item.columnName,
              value: item.value || null,
              formula: item.formula || null
            },
            select: {
              id: true,
              spreadsheet_id: true,
              row_index: true,
              column_name: true,
              value: true,
              formula: true,
              created_at: true,
              updated_at: true
            }
          });

          updatedData.push(updated);
        }

        return updatedData;
      });

      const dataResponses: SpreadsheetDataResponse[] = result.map(item => ({
        id: item.id,
        spreadsheetId: item.spreadsheet_id,
        rowIndex: item.row_index,
        columnName: item.column_name,
        value: item.value || undefined,
        formula: item.formula || undefined,
        createdAt: item.created_at.toISOString(),
        updatedAt: item.updated_at.toISOString()
      }));

      const response: ApiResponse<SpreadsheetDataResponse[]> = {
        success: true,
        data: dataResponses
      };

      return reply.send(response);
    } catch (error: any) {
      if (error.statusCode) {
        return reply.status(error.statusCode).send({
          success: false,
          error: error.message,
          details: error.validation
        } as ApiResponse);
      }

      fastify.log.error('Update spreadsheet data error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while updating spreadsheet data'
      } as ApiResponse);
    }
  });

  // POST /api/spreadsheets/:id/export/csv
  fastify.post<{
    Params: { id: string };
  }>('/:id/export/csv', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(spreadsheetParamsSchema, request.params);

      // TODO: Implement CSV export functionality
      return reply.status(501).send({
        success: false,
        error: 'CSV export not yet implemented'
      } as ApiResponse);
    } catch (error: any) {
      fastify.log.error('CSV export error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error during CSV export'
      } as ApiResponse);
    }
  });

  // POST /api/spreadsheets/:id/export/xlsx
  fastify.post<{
    Params: { id: string };
  }>('/:id/export/xlsx', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(spreadsheetParamsSchema, request.params);

      // TODO: Implement XLSX export functionality
      return reply.status(501).send({
        success: false,
        error: 'XLSX export not yet implemented'
      } as ApiResponse);
    } catch (error: any) {
      fastify.log.error('XLSX export error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error during XLSX export'
      } as ApiResponse);
    }
  });
}