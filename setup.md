# Scripts Manager - Setup Instructions

This document provides step-by-step instructions to set up and run the Scripts Manager application.

## Prerequisites

### Option 1: Using Docker (Recommended)
- Docker Desktop
- Docker Compose

### Option 2: Manual Setup
- .NET 8.0 SDK
- Node.js 18+
- Angular CLI
- SQL Server (LocalDB, Express, or Full)

## Quick Start with Docker

1. **Clone and Navigate**
   ```bash
   cd scripts_manager_app
   ```

2. **Start the Application**
   ```bash
   docker-compose up -d
   ```

3. **Access the Application**
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:5000
   - Database: localhost:1433

4. **Default Login Credentials**
   - Developer: dev@company.com / DevPass123!
   - Manager: manager@company.com / ManagerPass123!
   - Admin: admin@company.com / AdminPass123!

## Manual Setup

### Backend Setup

1. **Navigate to Backend Directory**
   ```bash
   cd backend/ScriptsManager.API
   ```

2. **Restore Dependencies**
   ```bash
   dotnet restore
   ```

3. **Update Connection String**
   Edit `appsettings.json`:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=ScriptsManagerDB;Trusted_Connection=true;MultipleActiveResultSets=true"
     }
   }
   ```

4. **Create Database**
   ```bash
   dotnet ef database update
   ```

5. **Run the Application**
   ```bash
   dotnet run
   ```

### Frontend Setup

1. **Navigate to Frontend Directory**
   ```bash
   cd frontend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Update API URL**
   Edit `src/app/services/auth.service.ts` and `src/app/services/api.service.ts`:
   ```typescript
   private readonly API_URL = 'http://localhost:5000/api';
   ```

4. **Run the Application**
   ```bash
   ng serve
   ```

## Database Setup

### Using SQL Server LocalDB (Default)
The application is configured to use SQL Server LocalDB by default. No additional setup is required.

### Using SQL Server Express/Full
1. Install SQL Server
2. Update the connection string in `appsettings.json`
3. Run the database schema script:
   ```sql
   -- Execute the contents of database/schema.sql
   ```

## Configuration

### Backend Configuration
Edit `backend/ScriptsManager.API/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Your connection string here"
  },
  "JwtSettings": {
    "SecretKey": "YourSuperSecretKeyThatIsAtLeast32CharactersLong!",
    "Issuer": "ScriptsManagerAPI",
    "Audience": "ScriptsManagerUsers",
    "ExpiryMinutes": 60
  }
}
```

### Frontend Configuration
Update API endpoints in:
- `src/app/services/auth.service.ts`
- `src/app/services/api.service.ts`

## Features

### Authentication & Roles
- **Developer**: Upload and manage SQL scripts
- **Manager**: Approve and deploy scripts to production
- **Admin**: Full system access including user management

### Script Management
- Upload SQL files with drag-and-drop
- Track script status: Doing → Done → Approved → Deployed
- Environment management: dev, qc, prod
- File validation and content preview

### Project & Sprint Management
- Create and manage projects
- Organize scripts by sprints
- Track script counts per project

### Approval Workflow
- Manager approval for production deployment
- Deployment history tracking
- Status notifications

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration (Admin only)
- `GET /api/auth/me` - Get current user

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/{id}` - Get project by ID
- `POST /api/projects` - Create project
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project

### Scripts
- `GET /api/scripts` - Get all scripts (with filters)
- `GET /api/scripts/{id}` - Get script by ID
- `POST /api/scripts/upload` - Upload script
- `PUT /api/scripts/{id}/status` - Update script status
- `POST /api/scripts/{id}/approve` - Approve script
- `POST /api/scripts/{id}/deploy` - Deploy script
- `DELETE /api/scripts/{id}` - Delete script

## Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Ensure SQL Server is running
   - Check connection string
   - Verify database exists

2. **CORS Issues**
   - Check backend CORS configuration
   - Verify frontend API URLs

3. **File Upload Issues**
   - Check uploads directory permissions
   - Verify file size limits

4. **Authentication Issues**
   - Check JWT configuration
   - Verify token expiration

### Docker Issues

1. **Container Won't Start**
   ```bash
   docker-compose logs [service-name]
   ```

2. **Database Connection**
   ```bash
   docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P YourStrong@Passw0rd
   ```

3. **Reset Everything**
   ```bash
   docker-compose down -v
   docker-compose up -d
   ```

## Development

### Adding New Features
1. Update backend models and controllers
2. Update frontend models and services
3. Update database schema if needed
4. Test with both Docker and manual setup

### Database Migrations
```bash
# Add migration
dotnet ef migrations add MigrationName

# Update database
dotnet ef database update
```

## Production Deployment

### Environment Variables
Set the following environment variables:
- `ConnectionStrings__DefaultConnection`
- `JwtSettings__SecretKey`
- `ASPNETCORE_ENVIRONMENT=Production`

### Security Considerations
- Change default passwords
- Use strong JWT secret key
- Enable HTTPS
- Configure proper CORS policies
- Set up proper file permissions

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review Docker logs
3. Verify configuration settings
4. Check database connectivity
