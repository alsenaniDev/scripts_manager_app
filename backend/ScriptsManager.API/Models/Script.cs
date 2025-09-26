using System.ComponentModel.DataAnnotations;

namespace ScriptsManager.API.Models
{
    public class Script
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(255)]
        public string FileName { get; set; } = string.Empty;

        [Required]
        [MaxLength(255)]
        public string OriginalFileName { get; set; } = string.Empty;

        [Required]
        [MaxLength(500)]
        public string FilePath { get; set; } = string.Empty;

        public long FileSize { get; set; }

        public string? Content { get; set; }

        public int ProjectId { get; set; }

        public int SprintId { get; set; }

        [Required]
        [MaxLength(50)]
        public string Environment { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = string.Empty;

        public int UploadedBy { get; set; }

        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

        public int? ApprovedBy { get; set; }

        public DateTime? ApprovedAt { get; set; }

        public int? DeployedBy { get; set; }

        public DateTime? DeployedAt { get; set; }

        [MaxLength(1000)]
        public string? DeploymentNotes { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public virtual Project Project { get; set; } = null!;
        public virtual Sprint Sprint { get; set; } = null!;
        public virtual User UploadedByUser { get; set; } = null!;
        public virtual User? ApprovedByUser { get; set; }
        public virtual User? DeployedByUser { get; set; }
        public virtual ICollection<DeploymentHistory> DeploymentHistories { get; set; } = new List<DeploymentHistory>();
    }
}
