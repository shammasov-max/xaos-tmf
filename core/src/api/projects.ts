import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import {
  createProjectSchema,
  updateProjectSchema,
  projectParamsSchema,
  projectsQuerySchema,
  validateSchema
} from '../utils/validation';
import {
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectResponse,
  ApiResponse,
  PaginatedResponse,
  ProjectsQueryParams
} from '../types/api';
import prisma from '../database/client';

export async function projectsRoutes(fastify: FastifyInstance) {
  // GET /api/projects
  fastify.get<{
    Querystring: ProjectsQueryParams;
  }>('/', async (request: FastifyRequest<{ Querystring: ProjectsQueryParams }>, reply: FastifyReply) => {
    try {
      const { page, limit, search } = validateSchema(projectsQuerySchema, request.query);

      // Build where clause for search
      const where = search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' as const } },
              { description: { contains: search, mode: 'insensitive' as const } }
            ]
          }
        : {};

      // Get total count for pagination
      const total = await prisma.projects.count({ where });

      // Get projects with pagination
      const projects = await prisma.projects.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          name: true,
          description: true,
          user_id: true,
          created_at: true,
          updated_at: true
        }
      });

      const projectResponses: ProjectResponse[] = projects.map(project => ({
        id: project.id,
        name: project.name,
        description: project.description || undefined,
        userId: project.user_id,
        createdAt: project.created_at.toISOString(),
        updatedAt: project.updated_at.toISOString()
      }));

      const response: PaginatedResponse<ProjectResponse> = {
        success: true,
        data: projectResponses,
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

      fastify.log.error('Get projects error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching projects'
      } as ApiResponse);
    }
  });

  // POST /api/projects
  fastify.post<{
    Body: CreateProjectRequest;
  }>('/', async (request: FastifyRequest<{ Body: CreateProjectRequest }>, reply: FastifyReply) => {
    try {
      const { name, description } = validateSchema(createProjectSchema, request.body);

      // TODO: Get user ID from JWT token
      const userId = 1; // Temporary - should come from authenticated user

      const project = await prisma.projects.create({
        data: {
          name,
          description: description || null,
          user_id: userId
        },
        select: {
          id: true,
          name: true,
          description: true,
          user_id: true,
          created_at: true,
          updated_at: true
        }
      });

      const projectResponse: ProjectResponse = {
        id: project.id,
        name: project.name,
        description: project.description || undefined,
        userId: project.user_id,
        createdAt: project.created_at.toISOString(),
        updatedAt: project.updated_at.toISOString()
      };

      const response: ApiResponse<ProjectResponse> = {
        success: true,
        data: projectResponse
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

      fastify.log.error('Create project error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while creating project'
      } as ApiResponse);
    }
  });

  // GET /api/projects/:id
  fastify.get<{
    Params: { id: string };
  }>('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(projectParamsSchema, request.params);

      const project = await prisma.projects.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          description: true,
          user_id: true,
          created_at: true,
          updated_at: true
        }
      });

      if (!project) {
        return reply.status(404).send({
          success: false,
          error: 'Project not found'
        } as ApiResponse);
      }

      const projectResponse: ProjectResponse = {
        id: project.id,
        name: project.name,
        description: project.description || undefined,
        userId: project.user_id,
        createdAt: project.created_at.toISOString(),
        updatedAt: project.updated_at.toISOString()
      };

      const response: ApiResponse<ProjectResponse> = {
        success: true,
        data: projectResponse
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

      fastify.log.error('Get project error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching project'
      } as ApiResponse);
    }
  });

  // PUT /api/projects/:id
  fastify.put<{
    Params: { id: string };
    Body: UpdateProjectRequest;
  }>('/:id', async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateProjectRequest }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(projectParamsSchema, request.params);
      const updateData = validateSchema(updateProjectSchema, request.body);

      // Check if project exists
      const existingProject = await prisma.projects.findUnique({
        where: { id }
      });

      if (!existingProject) {
        return reply.status(404).send({
          success: false,
          error: 'Project not found'
        } as ApiResponse);
      }

      // TODO: Check if user owns the project

      const project = await prisma.projects.update({
        where: { id },
        data: {
          ...updateData,
          updated_at: new Date()
        },
        select: {
          id: true,
          name: true,
          description: true,
          user_id: true,
          created_at: true,
          updated_at: true
        }
      });

      const projectResponse: ProjectResponse = {
        id: project.id,
        name: project.name,
        description: project.description || undefined,
        userId: project.user_id,
        createdAt: project.created_at.toISOString(),
        updatedAt: project.updated_at.toISOString()
      };

      const response: ApiResponse<ProjectResponse> = {
        success: true,
        data: projectResponse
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

      fastify.log.error('Update project error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while updating project'
      } as ApiResponse);
    }
  });

  // DELETE /api/projects/:id
  fastify.delete<{
    Params: { id: string };
  }>('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(projectParamsSchema, request.params);

      // Check if project exists
      const existingProject = await prisma.projects.findUnique({
        where: { id }
      });

      if (!existingProject) {
        return reply.status(404).send({
          success: false,
          error: 'Project not found'
        } as ApiResponse);
      }

      // TODO: Check if user owns the project

      await prisma.projects.delete({
        where: { id }
      });

      const response: ApiResponse = {
        success: true,
        message: 'Project deleted successfully'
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

      fastify.log.error('Delete project error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while deleting project'
      } as ApiResponse);
    }
  });
}