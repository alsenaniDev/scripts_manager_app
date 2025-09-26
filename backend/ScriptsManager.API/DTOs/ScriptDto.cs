using System.ComponentModel.DataAnnotations;

namespace ScriptsManager.API.DTOs
{
    public class ScriptDto
    {
        public int Id { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string OriginalFileName { get; set; } = string.Empty;
        public string FilePath { get; set; } = string.Empty;
        public long FileSize { get; set; }
        public string? Content { get; set; }
        public int ProjectId { get; set; }
        public string ProjectName { get; set; } = string.Empty;
        public int SprintId { get; set; }
        public string SprintName { get; set; } = string.Empty;
        public string Environment { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public int UploadedBy { get; set; }
        public string UploadedByName { get; set; } = string.Empty;
        public DateTime UploadedAt { get; set; }
        public int? ApprovedBy { get; set; }
        public string? ApprovedByName { get; set; }
        public DateTime? ApprovedAt { get; set; }
        public int? DeployedBy { get; set; }
        public string? DeployedByName { get; set; }
        public DateTime? DeployedAt { get; set; }
        public string? DeploymentNotes { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class CreateScriptRequest
    {
        [Required]
        public int ProjectId { get; set; }

        [Required]
        public int SprintId { get; set; }

        [Required]
        public string Environment { get; set; } = string.Empty;

        [Required]
        public IFormFile File { get; set; } = null!;
    }

    public class UpdateScriptRequest
    {
        [Required]
        public string Status { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string? DeploymentNotes { get; set; }
    }

    public class ApproveScriptRequest
    {
        [MaxLength(1000)]
        public string? Notes { get; set; }
    }

    public class DeployScriptRequest
    {
        [MaxLength(1000)]
        public string? DeploymentNotes { get; set; }
    }
}
