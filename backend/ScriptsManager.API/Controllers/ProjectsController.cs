using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ScriptsManager.API.Data;
using ScriptsManager.API.DTOs;

namespace ScriptsManager.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProjectsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<ProjectsController> _logger;

        public ProjectsController(ApplicationDbContext context, IMapper mapper, ILogger<ProjectsController> logger)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProjectDto>>> GetProjects()
        {
            try
            {
                var projects = await _context.Projects
                    .Include(p => p.CreatedByUser)
                    .Include(p => p.Scripts)
                    .Where(p => p.IsActive)
                    .Select(p => new ProjectDto
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Description = p.Description,
                        DatabaseName = p.DatabaseName,
                        IsActive = p.IsActive,
                        CreatedAt = p.CreatedAt,
                        UpdatedAt = p.UpdatedAt,
                        CreatedBy = p.CreatedBy,
                        CreatedByName = $"{p.CreatedByUser.FirstName} {p.CreatedByUser.LastName}",
                        ScriptCount = p.Scripts.Count(s => s.IsActive)
                    })
                    .ToListAsync();

                return Ok(projects);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting projects");
                return StatusCode(500, new { message = "An error occurred while getting projects" });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ProjectDto>> GetProject(int id)
        {
            try
            {
                var project = await _context.Projects
                    .Include(p => p.CreatedByUser)
                    .Include(p => p.Scripts)
                    .FirstOrDefaultAsync(p => p.Id == id && p.IsActive);

                if (project == null)
                {
                    return NotFound(new { message = "Project not found" });
                }

                var projectDto = new ProjectDto
                {
                    Id = project.Id,
                    Name = project.Name,
                    Description = project.Description,
                    DatabaseName = project.DatabaseName,
                    IsActive = project.IsActive,
                    CreatedAt = project.CreatedAt,
                    UpdatedAt = project.UpdatedAt,
                    CreatedBy = project.CreatedBy,
                    CreatedByName = $"{project.CreatedByUser.FirstName} {project.CreatedByUser.LastName}",
                    ScriptCount = project.Scripts.Count(s => s.IsActive)
                };

                return Ok(projectDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting project {ProjectId}", id);
                return StatusCode(500, new { message = "An error occurred while getting the project" });
            }
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<ActionResult<ProjectDto>> CreateProject([FromBody] CreateProjectRequest request)
        {
            try
            {
                var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
                {
                    return Unauthorized(new { message = "Invalid user" });
                }

                var project = new Models.Project
                {
                    Name = request.Name,
                    Description = request.Description,
                    DatabaseName = request.DatabaseName,
                    IsActive = true,
                    CreatedBy = userId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _context.Projects.Add(project);
                await _context.SaveChangesAsync();

                var projectDto = new ProjectDto
                {
                    Id = project.Id,
                    Name = project.Name,
                    Description = project.Description,
                    DatabaseName = project.DatabaseName,
                    IsActive = project.IsActive,
                    CreatedAt = project.CreatedAt,
                    UpdatedAt = project.UpdatedAt,
                    CreatedBy = project.CreatedBy,
                    CreatedByName = User.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value ?? "",
                    ScriptCount = 0
                };

                return CreatedAtAction(nameof(GetProject), new { id = project.Id }, projectDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating project");
                return StatusCode(500, new { message = "An error occurred while creating the project" });
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<ActionResult<ProjectDto>> UpdateProject(int id, [FromBody] UpdateProjectRequest request)
        {
            try
            {
                var project = await _context.Projects.FirstOrDefaultAsync(p => p.Id == id && p.IsActive);
                if (project == null)
                {
                    return NotFound(new { message = "Project not found" });
                }

                project.Name = request.Name;
                project.Description = request.Description;
                project.DatabaseName = request.DatabaseName;
                project.IsActive = request.IsActive;
                project.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                var projectDto = new ProjectDto
                {
                    Id = project.Id,
                    Name = project.Name,
                    Description = project.Description,
                    DatabaseName = project.DatabaseName,
                    IsActive = project.IsActive,
                    CreatedAt = project.CreatedAt,
                    UpdatedAt = project.UpdatedAt,
                    CreatedBy = project.CreatedBy,
                    CreatedByName = User.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value ?? "",
                    ScriptCount = await _context.Scripts.CountAsync(s => s.ProjectId == project.Id && s.IsActive)
                };

                return Ok(projectDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating project {ProjectId}", id);
                return StatusCode(500, new { message = "An error occurred while updating the project" });
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> DeleteProject(int id)
        {
            try
            {
                var project = await _context.Projects.FirstOrDefaultAsync(p => p.Id == id && p.IsActive);
                if (project == null)
                {
                    return NotFound(new { message = "Project not found" });
                }

                project.IsActive = false;
                project.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting project {ProjectId}", id);
                return StatusCode(500, new { message = "An error occurred while deleting the project" });
            }
        }
    }
}
