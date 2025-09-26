using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ScriptsManager.API.Data;
using ScriptsManager.API.DTOs;
using System.Security.Claims;

namespace ScriptsManager.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ScriptsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<ScriptsController> _logger;
        private readonly IWebHostEnvironment _environment;

        public ScriptsController(ApplicationDbContext context, ILogger<ScriptsController> logger, IWebHostEnvironment environment)
        {
            _context = context;
            _logger = logger;
            _environment = environment;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ScriptDto>>> GetScripts(
            [FromQuery] int? projectId = null,
            [FromQuery] int? sprintId = null,
            [FromQuery] string? environment = null,
            [FromQuery] string? status = null)
        {
            try
            {
                var query = _context.Scripts
                    .Include(s => s.Project)
                    .Include(s => s.Sprint)
                    .Include(s => s.UploadedByUser)
                    .Include(s => s.ApprovedByUser)
                    .Include(s => s.DeployedByUser)
                    .Where(s => s.IsActive);

                if (projectId.HasValue)
                    query = query.Where(s => s.ProjectId == projectId.Value);

                if (sprintId.HasValue)
                    query = query.Where(s => s.SprintId == sprintId.Value);

                if (!string.IsNullOrEmpty(environment))
                    query = query.Where(s => s.Environment == environment);

                if (!string.IsNullOrEmpty(status))
                    query = query.Where(s => s.Status == status);

                var scripts = await query
                    .Select(s => new ScriptDto
                    {
                        Id = s.Id,
                        FileName = s.FileName,
                        OriginalFileName = s.OriginalFileName,
                        FilePath = s.FilePath,
                        FileSize = s.FileSize,
                        Content = s.Content,
                        ProjectId = s.ProjectId,
                        ProjectName = s.Project.Name,
                        SprintId = s.SprintId,
                        SprintName = s.Sprint.Name,
                        Environment = s.Environment,
                        Status = s.Status,
                        UploadedBy = s.UploadedBy,
                        UploadedByName = $"{s.UploadedByUser.FirstName} {s.UploadedByUser.LastName}",
                        UploadedAt = s.UploadedAt,
                        ApprovedBy = s.ApprovedBy,
                        ApprovedByName = s.ApprovedByUser != null ? $"{s.ApprovedByUser.FirstName} {s.ApprovedByUser.LastName}" : null,
                        ApprovedAt = s.ApprovedAt,
                        DeployedBy = s.DeployedBy,
                        DeployedByName = s.DeployedByUser != null ? $"{s.DeployedByUser.FirstName} {s.DeployedByUser.LastName}" : null,
                        DeployedAt = s.DeployedAt,
                        DeploymentNotes = s.DeploymentNotes,
                        IsActive = s.IsActive,
                        CreatedAt = s.CreatedAt,
                        UpdatedAt = s.UpdatedAt
                    })
                    .ToListAsync();

                return Ok(scripts);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting scripts");
                return StatusCode(500, new { message = "An error occurred while getting scripts" });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ScriptDto>> GetScript(int id)
        {
            try
            {
                var script = await _context.Scripts
                    .Include(s => s.Project)
                    .Include(s => s.Sprint)
                    .Include(s => s.UploadedByUser)
                    .Include(s => s.ApprovedByUser)
                    .Include(s => s.DeployedByUser)
                    .FirstOrDefaultAsync(s => s.Id == id && s.IsActive);

                if (script == null)
                {
                    return NotFound(new { message = "Script not found" });
                }

                var scriptDto = new ScriptDto
                {
                    Id = script.Id,
                    FileName = script.FileName,
                    OriginalFileName = script.OriginalFileName,
                    FilePath = script.FilePath,
                    FileSize = script.FileSize,
                    Content = script.Content,
                    ProjectId = script.ProjectId,
                    ProjectName = script.Project.Name,
                    SprintId = script.SprintId,
                    SprintName = script.Sprint.Name,
                    Environment = script.Environment,
                    Status = script.Status,
                    UploadedBy = script.UploadedBy,
                    UploadedByName = $"{script.UploadedByUser.FirstName} {script.UploadedByUser.LastName}",
                    UploadedAt = script.UploadedAt,
                    ApprovedBy = script.ApprovedBy,
                    ApprovedByName = script.ApprovedByUser != null ? $"{script.ApprovedByUser.FirstName} {script.ApprovedByUser.LastName}" : null,
                    ApprovedAt = script.ApprovedAt,
                    DeployedBy = script.DeployedBy,
                    DeployedByName = script.DeployedByUser != null ? $"{script.DeployedByUser.FirstName} {script.DeployedByUser.LastName}" : null,
                    DeployedAt = script.DeployedAt,
                    DeploymentNotes = script.DeploymentNotes,
                    IsActive = script.IsActive,
                    CreatedAt = script.CreatedAt,
                    UpdatedAt = script.UpdatedAt
                };

                return Ok(scriptDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting script {ScriptId}", id);
                return StatusCode(500, new { message = "An error occurred while getting the script" });
            }
        }

        [HttpPost("upload")]
        public async Task<ActionResult<ScriptDto>> UploadScript([FromForm] CreateScriptRequest request)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
                {
                    return Unauthorized(new { message = "Invalid user" });
                }

                // Validate project and sprint exist
                var project = await _context.Projects.FirstOrDefaultAsync(p => p.Id == request.ProjectId && p.IsActive);
                if (project == null)
                {
                    return BadRequest(new { message = "Project not found" });
                }

                var sprint = await _context.Sprints.FirstOrDefaultAsync(s => s.Id == request.SprintId && s.IsActive);
                if (sprint == null)
                {
                    return BadRequest(new { message = "Sprint not found" });
                }

                // Create uploads directory if it doesn't exist
                var uploadsPath = Path.Combine(_environment.ContentRootPath, "uploads", "scripts");
                if (!Directory.Exists(uploadsPath))
                {
                    Directory.CreateDirectory(uploadsPath);
                }

                // Generate unique filename
                var fileExtension = Path.GetExtension(request.File.FileName);
                var fileName = $"{Guid.NewGuid()}{fileExtension}";
                var filePath = Path.Combine(uploadsPath, fileName);

                // Save file
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await request.File.CopyToAsync(stream);
                }

                // Read file content for storage
                var content = await System.IO.File.ReadAllTextAsync(filePath);

                var script = new Models.Script
                {
                    FileName = fileName,
                    OriginalFileName = request.File.FileName,
                    FilePath = filePath,
                    FileSize = request.File.Length,
                    Content = content,
                    ProjectId = request.ProjectId,
                    SprintId = request.SprintId,
                    Environment = request.Environment,
                    Status = "Doing",
                    UploadedBy = userId,
                    UploadedAt = DateTime.UtcNow,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _context.Scripts.Add(script);
                await _context.SaveChangesAsync();

                var scriptDto = new ScriptDto
                {
                    Id = script.Id,
                    FileName = script.FileName,
                    OriginalFileName = script.OriginalFileName,
                    FilePath = script.FilePath,
                    FileSize = script.FileSize,
                    Content = script.Content,
                    ProjectId = script.ProjectId,
                    ProjectName = project.Name,
                    SprintId = script.SprintId,
                    SprintName = sprint.Name,
                    Environment = script.Environment,
                    Status = script.Status,
                    UploadedBy = script.UploadedBy,
                    UploadedByName = User.FindFirst(ClaimTypes.Name)?.Value ?? "",
                    UploadedAt = script.UploadedAt,
                    IsActive = script.IsActive,
                    CreatedAt = script.CreatedAt,
                    UpdatedAt = script.UpdatedAt
                };

                return CreatedAtAction(nameof(GetScript), new { id = script.Id }, scriptDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading script");
                return StatusCode(500, new { message = "An error occurred while uploading the script" });
            }
        }

        [HttpPut("{id}/status")]
        public async Task<ActionResult<ScriptDto>> UpdateScriptStatus(int id, [FromBody] UpdateScriptRequest request)
        {
            try
            {
                var script = await _context.Scripts.FirstOrDefaultAsync(s => s.Id == id && s.IsActive);
                if (script == null)
                {
                    return NotFound(new { message = "Script not found" });
                }

                script.Status = request.Status;
                script.DeploymentNotes = request.DeploymentNotes;
                script.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return Ok(new { message = "Script status updated successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating script status {ScriptId}", id);
                return StatusCode(500, new { message = "An error occurred while updating the script status" });
            }
        }

        [HttpPost("{id}/approve")]
        [Authorize(Roles = "Manager,Admin")]
        public async Task<ActionResult> ApproveScript(int id, [FromBody] ApproveScriptRequest request)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
                {
                    return Unauthorized(new { message = "Invalid user" });
                }

                var script = await _context.Scripts.FirstOrDefaultAsync(s => s.Id == id && s.IsActive);
                if (script == null)
                {
                    return NotFound(new { message = "Script not found" });
                }

                if (script.Status != "Done")
                {
                    return BadRequest(new { message = "Script must be in 'Done' status to be approved" });
                }

                script.Status = "Approved";
                script.ApprovedBy = userId;
                script.ApprovedAt = DateTime.UtcNow;
                script.DeploymentNotes = request.Notes;
                script.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return Ok(new { message = "Script approved successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error approving script {ScriptId}", id);
                return StatusCode(500, new { message = "An error occurred while approving the script" });
            }
        }

        [HttpPost("{id}/deploy")]
        [Authorize(Roles = "Manager,Admin")]
        public async Task<ActionResult> DeployScript(int id, [FromBody] DeployScriptRequest request)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
                {
                    return Unauthorized(new { message = "Invalid user" });
                }

                var script = await _context.Scripts.FirstOrDefaultAsync(s => s.Id == id && s.IsActive);
                if (script == null)
                {
                    return NotFound(new { message = "Script not found" });
                }

                if (script.Status != "Approved")
                {
                    return BadRequest(new { message = "Script must be approved before deployment" });
                }

                script.Status = "Deployed";
                script.DeployedBy = userId;
                script.DeployedAt = DateTime.UtcNow;
                script.DeploymentNotes = request.DeploymentNotes;
                script.UpdatedAt = DateTime.UtcNow;

                // Create deployment history record
                var deploymentHistory = new Models.DeploymentHistory
                {
                    ScriptId = script.Id,
                    Environment = script.Environment,
                    Status = "Deployed",
                    DeployedBy = userId,
                    DeployedAt = DateTime.UtcNow,
                    DeploymentNotes = request.DeploymentNotes
                };

                _context.DeploymentHistories.Add(deploymentHistory);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Script deployed successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deploying script {ScriptId}", id);
                return StatusCode(500, new { message = "An error occurred while deploying the script" });
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> DeleteScript(int id)
        {
            try
            {
                var script = await _context.Scripts.FirstOrDefaultAsync(s => s.Id == id && s.IsActive);
                if (script == null)
                {
                    return NotFound(new { message = "Script not found" });
                }

                script.IsActive = false;
                script.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting script {ScriptId}", id);
                return StatusCode(500, new { message = "An error occurred while deleting the script" });
            }
        }
    }
}
