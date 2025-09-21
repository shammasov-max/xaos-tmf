import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import {
  createNodeSchema,
  updateNodeSchema,
  nodeParamsSchema,
  nodesQuerySchema,
  createConnectionSchema,
  connectionParamsSchema,
  validateSchema
} from '../utils/validation';
import {
  CreateNodeRequest,
  UpdateNodeRequest,
  NodeResponse,
  CreateConnectionRequest,
  ConnectionResponse,
  ApiResponse,
  PaginatedResponse,
  NodesQueryParams
} from '../types/api';
import prisma from '../database/client';

export async function nodesRoutes(fastify: FastifyInstance) {
  // GET /api/nodes
  fastify.get<{
    Querystring: NodesQueryParams;
  }>('/', async (request: FastifyRequest<{ Querystring: NodesQueryParams }>, reply: FastifyReply) => {
    try {
      const { page, limit, projectId, nodeType } = validateSchema(nodesQuerySchema, request.query);

      // Build where clause
      const where: any = {};
      if (projectId) where.project_id = projectId;
      if (nodeType) where.node_type = nodeType;

      // Get total count for pagination
      const total = await prisma.node_configurations.count({ where });

      // Get nodes with pagination
      const nodes = await prisma.node_configurations.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          project_id: true,
          name: true,
          node_type: true,
          configuration: true,
          position_x: true,
          position_y: true,
          created_at: true,
          updated_at: true
        }
      });

      const nodeResponses: NodeResponse[] = nodes.map(node => ({
        id: node.id,
        projectId: node.project_id,
        name: node.name,
        nodeType: node.node_type,
        configuration: node.configuration as any,
        positionX: node.position_x,
        positionY: node.position_y,
        createdAt: node.created_at.toISOString(),
        updatedAt: node.updated_at.toISOString()
      }));

      const response: PaginatedResponse<NodeResponse> = {
        success: true,
        data: nodeResponses,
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

      fastify.log.error('Get nodes error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching nodes'
      } as ApiResponse);
    }
  });

  // POST /api/nodes
  fastify.post<{
    Body: CreateNodeRequest;
  }>('/', async (request: FastifyRequest<{ Body: CreateNodeRequest }>, reply: FastifyReply) => {
    try {
      const { projectId, name, nodeType, configuration, positionX, positionY } = validateSchema(createNodeSchema, request.body);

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

      const node = await prisma.node_configurations.create({
        data: {
          project_id: projectId,
          name,
          node_type: nodeType,
          configuration: configuration as any,
          position_x: positionX || 0,
          position_y: positionY || 0
        },
        select: {
          id: true,
          project_id: true,
          name: true,
          node_type: true,
          configuration: true,
          position_x: true,
          position_y: true,
          created_at: true,
          updated_at: true
        }
      });

      const nodeResponse: NodeResponse = {
        id: node.id,
        projectId: node.project_id,
        name: node.name,
        nodeType: node.node_type,
        configuration: node.configuration as any,
        positionX: node.position_x,
        positionY: node.position_y,
        createdAt: node.created_at.toISOString(),
        updatedAt: node.updated_at.toISOString()
      };

      const response: ApiResponse<NodeResponse> = {
        success: true,
        data: nodeResponse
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

      fastify.log.error('Create node error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while creating node'
      } as ApiResponse);
    }
  });

  // GET /api/nodes/:id
  fastify.get<{
    Params: { id: string };
  }>('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(nodeParamsSchema, request.params);

      const node = await prisma.node_configurations.findUnique({
        where: { id },
        select: {
          id: true,
          project_id: true,
          name: true,
          node_type: true,
          configuration: true,
          position_x: true,
          position_y: true,
          created_at: true,
          updated_at: true
        }
      });

      if (!node) {
        return reply.status(404).send({
          success: false,
          error: 'Node not found'
        } as ApiResponse);
      }

      const nodeResponse: NodeResponse = {
        id: node.id,
        projectId: node.project_id,
        name: node.name,
        nodeType: node.node_type,
        configuration: node.configuration as any,
        positionX: node.position_x,
        positionY: node.position_y,
        createdAt: node.created_at.toISOString(),
        updatedAt: node.updated_at.toISOString()
      };

      const response: ApiResponse<NodeResponse> = {
        success: true,
        data: nodeResponse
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

      fastify.log.error('Get node error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching node'
      } as ApiResponse);
    }
  });

  // PUT /api/nodes/:id
  fastify.put<{
    Params: { id: string };
    Body: UpdateNodeRequest;
  }>('/:id', async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateNodeRequest }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(nodeParamsSchema, request.params);
      const updateData = validateSchema(updateNodeSchema, request.body);

      // Check if node exists
      const existingNode = await prisma.node_configurations.findUnique({
        where: { id }
      });

      if (!existingNode) {
        return reply.status(404).send({
          success: false,
          error: 'Node not found'
        } as ApiResponse);
      }

      const node = await prisma.node_configurations.update({
        where: { id },
        data: {
          ...updateData,
          node_type: updateData.nodeType,
          configuration: updateData.configuration as any,
          position_x: updateData.positionX,
          position_y: updateData.positionY,
          updated_at: new Date()
        },
        select: {
          id: true,
          project_id: true,
          name: true,
          node_type: true,
          configuration: true,
          position_x: true,
          position_y: true,
          created_at: true,
          updated_at: true
        }
      });

      const nodeResponse: NodeResponse = {
        id: node.id,
        projectId: node.project_id,
        name: node.name,
        nodeType: node.node_type,
        configuration: node.configuration as any,
        positionX: node.position_x,
        positionY: node.position_y,
        createdAt: node.created_at.toISOString(),
        updatedAt: node.updated_at.toISOString()
      };

      const response: ApiResponse<NodeResponse> = {
        success: true,
        data: nodeResponse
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

      fastify.log.error('Update node error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while updating node'
      } as ApiResponse);
    }
  });

  // DELETE /api/nodes/:id
  fastify.delete<{
    Params: { id: string };
  }>('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(nodeParamsSchema, request.params);

      // Check if node exists
      const existingNode = await prisma.node_configurations.findUnique({
        where: { id }
      });

      if (!existingNode) {
        return reply.status(404).send({
          success: false,
          error: 'Node not found'
        } as ApiResponse);
      }

      await prisma.node_configurations.delete({
        where: { id }
      });

      const response: ApiResponse = {
        success: true,
        message: 'Node deleted successfully'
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

      fastify.log.error('Delete node error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while deleting node'
      } as ApiResponse);
    }
  });

  // POST /api/nodes/:id/execute
  fastify.post<{
    Params: { id: string };
  }>('/:id/execute', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(nodeParamsSchema, request.params);

      // Verify node exists
      const node = await prisma.node_configurations.findUnique({
        where: { id }
      });

      if (!node) {
        return reply.status(404).send({
          success: false,
          error: 'Node not found'
        } as ApiResponse);
      }

      // TODO: Implement node execution logic based on node type
      return reply.status(501).send({
        success: false,
        error: 'Node execution not yet implemented'
      } as ApiResponse);
    } catch (error: any) {
      fastify.log.error('Execute node error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error during node execution'
      } as ApiResponse);
    }
  });

  // GET /api/nodes/project/:projectId/connections
  fastify.get<{
    Params: { projectId: string };
  }>('/project/:projectId/connections', async (request: FastifyRequest<{ Params: { projectId: string } }>, reply: FastifyReply) => {
    try {
      const projectId = Number(request.params.projectId);

      if (!projectId || projectId <= 0) {
        return reply.status(400).send({
          success: false,
          error: 'Invalid project ID'
        } as ApiResponse);
      }

      const connections = await prisma.node_connections.findMany({
        where: { project_id: projectId },
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          project_id: true,
          source_node_id: true,
          target_node_id: true,
          source_port: true,
          target_port: true,
          created_at: true
        }
      });

      const connectionResponses: ConnectionResponse[] = connections.map(connection => ({
        id: connection.id,
        projectId: connection.project_id,
        sourceNodeId: connection.source_node_id,
        targetNodeId: connection.target_node_id,
        sourcePort: connection.source_port,
        targetPort: connection.target_port,
        createdAt: connection.created_at.toISOString()
      }));

      const response: ApiResponse<ConnectionResponse[]> = {
        success: true,
        data: connectionResponses
      };

      return reply.send(response);
    } catch (error: any) {
      fastify.log.error('Get connections error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching connections'
      } as ApiResponse);
    }
  });

  // POST /api/nodes/connections
  fastify.post<{
    Body: CreateConnectionRequest;
  }>('/connections', async (request: FastifyRequest<{ Body: CreateConnectionRequest }>, reply: FastifyReply) => {
    try {
      const { projectId, sourceNodeId, targetNodeId, sourcePort, targetPort } = validateSchema(createConnectionSchema, request.body);

      // Verify both nodes exist and belong to the project
      const [sourceNode, targetNode] = await Promise.all([
        prisma.node_configurations.findFirst({
          where: { id: sourceNodeId, project_id: projectId }
        }),
        prisma.node_configurations.findFirst({
          where: { id: targetNodeId, project_id: projectId }
        })
      ]);

      if (!sourceNode) {
        return reply.status(404).send({
          success: false,
          error: 'Source node not found in this project'
        } as ApiResponse);
      }

      if (!targetNode) {
        return reply.status(404).send({
          success: false,
          error: 'Target node not found in this project'
        } as ApiResponse);
      }

      // Check if connection already exists
      const existingConnection = await prisma.node_connections.findFirst({
        where: {
          project_id: projectId,
          source_node_id: sourceNodeId,
          target_node_id: targetNodeId,
          source_port: sourcePort,
          target_port: targetPort
        }
      });

      if (existingConnection) {
        return reply.status(409).send({
          success: false,
          error: 'Connection already exists'
        } as ApiResponse);
      }

      const connection = await prisma.node_connections.create({
        data: {
          project_id: projectId,
          source_node_id: sourceNodeId,
          target_node_id: targetNodeId,
          source_port: sourcePort,
          target_port: targetPort
        },
        select: {
          id: true,
          project_id: true,
          source_node_id: true,
          target_node_id: true,
          source_port: true,
          target_port: true,
          created_at: true
        }
      });

      const connectionResponse: ConnectionResponse = {
        id: connection.id,
        projectId: connection.project_id,
        sourceNodeId: connection.source_node_id,
        targetNodeId: connection.target_node_id,
        sourcePort: connection.source_port,
        targetPort: connection.target_port,
        createdAt: connection.created_at.toISOString()
      };

      const response: ApiResponse<ConnectionResponse> = {
        success: true,
        data: connectionResponse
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

      fastify.log.error('Create connection error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while creating connection'
      } as ApiResponse);
    }
  });

  // DELETE /api/nodes/connections/:id
  fastify.delete<{
    Params: { id: string };
  }>('/connections/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = validateSchema(connectionParamsSchema, request.params);

      // Check if connection exists
      const existingConnection = await prisma.node_connections.findUnique({
        where: { id }
      });

      if (!existingConnection) {
        return reply.status(404).send({
          success: false,
          error: 'Connection not found'
        } as ApiResponse);
      }

      await prisma.node_connections.delete({
        where: { id }
      });

      const response: ApiResponse = {
        success: true,
        message: 'Connection deleted successfully'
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

      fastify.log.error('Delete connection error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while deleting connection'
      } as ApiResponse);
    }
  });
}