using System.ComponentModel.DataAnnotations;

namespace ScriptsManager.API.Models
{
    public class DeploymentHistory
    {
        public int Id { get; set; }

        public int ScriptId { get; set; }

        [Required]
        [MaxLength(50)]
        public string Environment { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = string.Empty;

        public int DeployedBy { get; set; }

        public DateTime DeployedAt { get; set; } = DateTime.UtcNow;

        [MaxLength(1000)]
        public string? DeploymentNotes { get; set; }

        public int? ExecutionTime { get; set; } // in milliseconds

        public string? ErrorMessage { get; set; }

        // Navigation properties
        public virtual Script Script { get; set; } = null!;
        public virtual User DeployedByUser { get; set; } = null!;
    }
}
