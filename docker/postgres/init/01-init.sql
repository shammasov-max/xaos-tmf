-- XAOS Database Initialization Script
-- This script runs when the PostgreSQL container starts for the first time

-- Create the main database if it doesn't exist
SELECT 'CREATE DATABASE xaos_development'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'xaos_development')\gexec

-- Create a test database for running tests
SELECT 'CREATE DATABASE xaos_test'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'xaos_test')\gexec

-- Grant all privileges to the xaos_user
GRANT ALL PRIVILEGES ON DATABASE xaos_development TO xaos_user;
GRANT ALL PRIVILEGES ON DATABASE xaos_test TO xaos_user;

-- Create extensions that might be useful
\c xaos_development;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

\c xaos_test;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
