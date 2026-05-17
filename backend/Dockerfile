FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY src/ArkAse.Domain/ ArkAse.Domain/
COPY src/ArkAse.Application/ ArkAse.Application/
COPY src/ArkAse.Infrastructure/ ArkAse.Infrastructure/
COPY src/ArkAse.Api/ ArkAse.Api/
RUN dotnet restore ArkAse.Api/ArkAse.Api.csproj
RUN dotnet publish ArkAse.Api/ArkAse.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*
COPY --from=build /app .
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD curl --silent --fail http://localhost:8080/health || exit 1
EXPOSE 8080
ENTRYPOINT ["dotnet", "ArkAse.Api.dll"]
ENV ASPNETCORE_URLS=http://+:8080
