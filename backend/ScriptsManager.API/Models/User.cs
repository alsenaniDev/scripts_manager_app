using System.ComponentModel.DataAnnotations;

namespace ScriptsManager.API.Models
{
    public class User
    {
        public int Id { get; set; }

        [Required]
        [EmailAddress]
        [MaxLength(255)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MaxLength(255)]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Role { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public virtual ICollection<Project> CreatedProjects { get; set; } = new List<Project>();
        public virtual ICollection<Sprint> CreatedSprints { get; set; } = new List<Sprint>();
        public virtual ICollection<Script> UploadedScripts { get; set; } = new List<Script>();
        public virtual ICollection<Script> ApprovedScripts { get; set; } = new List<Script>();
        public virtual ICollection<Script> DeployedScripts { get; set; } = new List<Script>();
        public virtual ICollection<DeploymentHistory> DeploymentHistories { get; set; } = new List<DeploymentHistory>();
        public virtual ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    }
}
