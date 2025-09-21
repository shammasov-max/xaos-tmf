import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { loginSchema, registerSchema, validateSchema } from '../utils/validation';
import { LoginRequest, RegisterRequest, AuthResponse, ApiResponse } from '../types/api';
import prisma from '../database/client';

export async function authRoutes(fastify: FastifyInstance) {
  // POST /api/auth/register
  fastify.post<{
    Body: RegisterRequest;
  }>('/register', async (request: FastifyRequest<{ Body: RegisterRequest }>, reply: FastifyReply) => {
    try {
      const { email, password, name } = validateSchema(registerSchema, request.body);

      // Check if user already exists
      const existingUser = await prisma.users.findUnique({
        where: { email }
      });

      if (existingUser) {
        return reply.status(409).send({
          success: false,
          error: 'User already exists with this email'
        } as ApiResponse);
      }

      // TODO: Hash password with bcrypt
      const passwordHash = password; // Temporary - should be hashed

      // Create user
      const user = await prisma.users.create({
        data: {
          email,
          password_hash: passwordHash,
          // Note: 'name' field not in schema, will be added when schema is updated
        },
        select: {
          id: true,
          email: true,
          created_at: true
        }
      });

      // TODO: Generate JWT token
      const token = 'temporary-token'; // Temporary - should be actual JWT

      const response: ApiResponse<AuthResponse> = {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email
          },
          token
        }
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

      fastify.log.error('Registration error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error during registration'
      } as ApiResponse);
    }
  });

  // POST /api/auth/login
  fastify.post<{
    Body: LoginRequest;
  }>('/login', async (request: FastifyRequest<{ Body: LoginRequest }>, reply: FastifyReply) => {
    try {
      const { email, password } = validateSchema(loginSchema, request.body);

      // Find user by email
      const user = await prisma.users.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          password_hash: true
        }
      });

      if (!user) {
        return reply.status(401).send({
          success: false,
          error: 'Invalid email or password'
        } as ApiResponse);
      }

      // TODO: Compare password with bcrypt
      const passwordValid = user.password_hash === password; // Temporary - should use bcrypt

      if (!passwordValid) {
        return reply.status(401).send({
          success: false,
          error: 'Invalid email or password'
        } as ApiResponse);
      }

      // TODO: Generate JWT token
      const token = 'temporary-token'; // Temporary - should be actual JWT

      const response: ApiResponse<AuthResponse> = {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email
          },
          token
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

      fastify.log.error('Login error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error during login'
      } as ApiResponse);
    }
  });

  // POST /api/auth/logout
  fastify.post('/logout', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // TODO: Implement JWT token invalidation/blacklisting

      const response: ApiResponse = {
        success: true,
        message: 'Successfully logged out'
      };

      return reply.send(response);
    } catch (error: any) {
      fastify.log.error('Logout error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error during logout'
      } as ApiResponse);
    }
  });

  // GET /api/auth/me
  fastify.get('/me', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // TODO: Implement JWT token verification and user extraction

      // For now, return a placeholder response
      return reply.status(401).send({
        success: false,
        error: 'Authentication required'
      } as ApiResponse);
    } catch (error: any) {
      fastify.log.error('Get user error:', error);
      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching user'
      } as ApiResponse);
    }
  });
}