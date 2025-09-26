# Use the official .NET 8 runtime as the base image
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

# Use the official .NET 8 SDK as the build image
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy the project file and restore dependencies
COPY ["ScriptsManager.API/ScriptsManager.API.csproj", "ScriptsManager.API/"]
RUN dotnet restore "ScriptsManager.API/ScriptsManager.API.csproj"

# Copy the rest of the source code
COPY . .
WORKDIR "/src/ScriptsManager.API"

# Build the application
RUN dotnet build "ScriptsManager.API.csproj" -c Release -o /app/build

# Publish the application
FROM build AS publish
RUN dotnet publish "ScriptsManager.API.csproj" -c Release -o /app/publish

# Create the final runtime image
FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .

# Create uploads directory
RUN mkdir -p /app/uploads/scripts

# Set the entry point
ENTRYPOINT ["dotnet", "ScriptsManager.API.dll"]
