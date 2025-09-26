-- SQL Migration Scripts Manager Database Schema
-- This script creates the database schema for the application

USE [ScriptsManagerDB]
GO

-- Create Users table
CREATE TABLE [dbo].[Users] (
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [Email] [nvarchar](255) NOT NULL,
    [PasswordHash] [nvarchar](255) NOT NULL,
    [FirstName] [nvarchar](100) NOT NULL,
    [LastName] [nvarchar](100) NOT NULL,
    [Role] [nvarchar](50) NOT NULL, -- Developer, Manager, Admin
    [IsActive] [bit] NOT NULL DEFAULT 1,
    [CreatedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT [PK_Users] PRIMARY KEY CLUSTERED ([Id] ASC),
    CONSTRAINT [UQ_Users_Email] UNIQUE ([Email])
);

-- Create Projects table
CREATE TABLE [dbo].[Projects] (
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [Name] [nvarchar](255) NOT NULL,
    [Description] [nvarchar](500) NULL,
    [DatabaseName] [nvarchar](255) NOT NULL,
    [IsActive] [bit] NOT NULL DEFAULT 1,
    [CreatedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] [int] NOT NULL,
    CONSTRAINT [PK_Projects] PRIMARY KEY CLUSTERED ([Id] ASC),
    CONSTRAINT [FK_Projects_Users] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Users] ([Id])
);

-- Create Sprints table
CREATE TABLE [dbo].[Sprints] (
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [Name] [nvarchar](100) NOT NULL,
    [Description] [nvarchar](500) NULL,
    [StartDate] [datetime2] NOT NULL,
    [EndDate] [datetime2] NOT NULL,
    [IsActive] [bit] NOT NULL DEFAULT 1,
    [CreatedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] [int] NOT NULL,
    CONSTRAINT [PK_Sprints] PRIMARY KEY CLUSTERED ([Id] ASC),
    CONSTRAINT [FK_Sprints_Users] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Users] ([Id])
);

-- Create Scripts table
CREATE TABLE [dbo].[Scripts] (
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [FileName] [nvarchar](255) NOT NULL,
    [OriginalFileName] [nvarchar](255) NOT NULL,
    [FilePath] [nvarchar](500) NOT NULL,
    [FileSize] [bigint] NOT NULL,
    [Content] [nvarchar](max) NULL, -- Store SQL content for validation
    [ProjectId] [int] NOT NULL,
    [SprintId] [int] NOT NULL,
    [Environment] [nvarchar](50) NOT NULL, -- dev, qc, prod
    [Status] [nvarchar](50) NOT NULL, -- Doing, Done, Deployed
    [UploadedBy] [int] NOT NULL,
    [UploadedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    [ApprovedBy] [int] NULL,
    [ApprovedAt] [datetime2] NULL,
    [DeployedBy] [int] NULL,
    [DeployedAt] [datetime2] NULL,
    [DeploymentNotes] [nvarchar](1000) NULL,
    [IsActive] [bit] NOT NULL DEFAULT 1,
    [CreatedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT [PK_Scripts] PRIMARY KEY CLUSTERED ([Id] ASC),
    CONSTRAINT [FK_Scripts_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id]),
    CONSTRAINT [FK_Scripts_Sprints] FOREIGN KEY ([SprintId]) REFERENCES [dbo].[Sprints] ([Id]),
    CONSTRAINT [FK_Scripts_UploadedBy] FOREIGN KEY ([UploadedBy]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_Scripts_ApprovedBy] FOREIGN KEY ([ApprovedBy]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_Scripts_DeployedBy] FOREIGN KEY ([DeployedBy]) REFERENCES [dbo].[Users] ([Id])
);

-- Create DeploymentHistory table
CREATE TABLE [dbo].[DeploymentHistory] (
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [ScriptId] [int] NOT NULL,
    [Environment] [nvarchar](50) NOT NULL,
    [Status] [nvarchar](50) NOT NULL, -- Deployed, Failed, RolledBack
    [DeployedBy] [int] NOT NULL,
    [DeployedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    [DeploymentNotes] [nvarchar](1000) NULL,
    [ExecutionTime] [int] NULL, -- in milliseconds
    [ErrorMessage] [nvarchar](max) NULL,
    CONSTRAINT [PK_DeploymentHistory] PRIMARY KEY CLUSTERED ([Id] ASC),
    CONSTRAINT [FK_DeploymentHistory_Scripts] FOREIGN KEY ([ScriptId]) REFERENCES [dbo].[Scripts] ([Id]),
    CONSTRAINT [FK_DeploymentHistory_Users] FOREIGN KEY ([DeployedBy]) REFERENCES [dbo].[Users] ([Id])
);

-- Create Notifications table
CREATE TABLE [dbo].[Notifications] (
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [UserId] [int] NOT NULL,
    [Title] [nvarchar](255) NOT NULL,
    [Message] [nvarchar](1000) NOT NULL,
    [Type] [nvarchar](50) NOT NULL, -- Info, Warning, Error, Success
    [IsRead] [bit] NOT NULL DEFAULT 0,
    [CreatedAt] [datetime2] NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT [PK_Notifications] PRIMARY KEY CLUSTERED ([Id] ASC),
    CONSTRAINT [FK_Notifications_Users] FOREIGN KEY ([UserId]) REFERENCES [dbo].[Users] ([Id])
);

-- Create indexes for better performance
CREATE INDEX [IX_Users_Email] ON [dbo].[Users] ([Email]);
CREATE INDEX [IX_Projects_Name] ON [dbo].[Projects] ([Name]);
CREATE INDEX [IX_Sprints_Name] ON [dbo].[Sprints] ([Name]);
CREATE INDEX [IX_Scripts_ProjectId] ON [dbo].[Scripts] ([ProjectId]);
CREATE INDEX [IX_Scripts_SprintId] ON [dbo].[Scripts] ([SprintId]);
CREATE INDEX [IX_Scripts_Environment] ON [dbo].[Scripts] ([Environment]);
CREATE INDEX [IX_Scripts_Status] ON [dbo].[Scripts] ([Status]);
CREATE INDEX [IX_Scripts_UploadedBy] ON [dbo].[Scripts] ([UploadedBy]);
CREATE INDEX [IX_DeploymentHistory_ScriptId] ON [dbo].[DeploymentHistory] ([ScriptId]);
CREATE INDEX [IX_Notifications_UserId] ON [dbo].[Notifications] ([UserId]);
CREATE INDEX [IX_Notifications_IsRead] ON [dbo].[Notifications] ([IsRead]);

-- Insert default users
INSERT INTO [dbo].[Users] ([Email], [PasswordHash], [FirstName], [LastName], [Role], [IsActive])
VALUES 
    ('dev@company.com', 'AQAAAAEAACcQAAAAEHashForDevUser123', 'John', 'Developer', 'Developer', 1),
    ('manager@company.com', 'AQAAAAEAACcQAAAAEHashForManagerUser123', 'Jane', 'Manager', 'Manager', 1),
    ('admin@company.com', 'AQAAAAEAACcQAAAAEHashForAdminUser123', 'Admin', 'User', 'Admin', 1);

-- Insert sample project
INSERT INTO [dbo].[Projects] ([Name], [Description], [DatabaseName], [IsActive], [CreatedBy])
VALUES 
    ('E-Commerce Platform', 'Main e-commerce application database', 'ECommerceDB', 1, 1),
    ('User Management', 'User authentication and management system', 'UserMgmtDB', 1, 1);

-- Insert sample sprint
INSERT INTO [dbo].[Sprints] ([Name], [Description], [StartDate], [EndDate], [IsActive], [CreatedBy])
VALUES 
    ('Sprint 20', 'Q4 2024 Sprint 20', '2024-01-01', '2024-01-15', 1, 1);

GO
