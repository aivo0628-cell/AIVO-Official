export class OpenApiDocumentError extends Error {
  constructor(message) {
    super(message);
    this.name = "OpenApiDocumentError";
  }
}

export class OpenApiDocument {
  constructor({ title = "AIVO API", version = "1.0.0" } = {}) {
    if (typeof title !== "string" || title.trim().length === 0) {
      throw new OpenApiDocumentError("OpenAPI title is required");
    }
    if (typeof version !== "string" || version.trim().length === 0) {
      throw new OpenApiDocumentError("OpenAPI version is required");
    }
    this.title = title;
    this.version = version;
  }

  document() {
    return {
      openapi: "3.1.0",
      info: {
        title: this.title,
        version: this.version,
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "OpaqueSessionToken",
          },
        },
      },
      paths: {
        "/health": {
          get: {
            summary: "AIVO service health",
            responses: {
              "200": { description: "Healthy" },
              "503": { description: "Unhealthy" },
            },
          },
        },
        "/profiles/{id}": {
          get: {
            summary: "Get a profile",
            security: [{ bearerAuth: [] }],
            parameters: [{
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            }],
            responses: {
              "200": { description: "Profile found" },
              "401": { description: "Unauthorized" },
              "404": { description: "Profile not found" },
            },
          },
        },
        "/backups": {
          get: {
            summary: "List application backups",
            security: [{ bearerAuth: [] }],
            responses: {
              "200": { description: "Backup list" },
              "401": { description: "Unauthorized" },
            },
          },
        },
      },
    };
  }
}
