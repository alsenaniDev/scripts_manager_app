using ScriptsManager.API.DTOs;
using ScriptsManager.API.Models;

namespace ScriptsManager.API.Services
{
    public interface IAuthService
    {
        Task<LoginResponse> LoginAsync(LoginRequest request);
        Task<UserDto> RegisterAsync(RegisterRequest request);
        Task<string> GenerateJwtTokenAsync(User user);
        Task<User?> GetUserByEmailAsync(string email);
        Task<bool> ValidatePasswordAsync(string password, string hash);
        Task<string> HashPasswordAsync(string password);
    }
}
