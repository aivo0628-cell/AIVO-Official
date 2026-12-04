export class ApiSchemaError extends Error {
  constructor(message) {
    super(message);
    this.name = "ApiSchemaError";
  }
}

export class ApiSchema {
  constructor(schema) {
    if (!schema || typeof schema !== "object" || Array.isArray(schema)) {
      throw new ApiSchemaError("API schema must be an object");
    }
    this.schema = schema;
  }

  validate(value) {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      throw new ApiSchemaError("API payload must be an object");
    }
    const errors = [];
    for (const [field, definition] of Object.entries(this.schema)) {
      const present = Object.hasOwn(value, field);
      if (definition.required && !present) {
        errors.push(`${field} is required`);
        continue;
      }
      if (!present) continue;
      const fieldValue = value[field];
      if (definition.type === "string" && typeof fieldValue !== "string") {
        errors.push(`${field} must be a string`);
      } else if (definition.type === "number" && typeof fieldValue !== "number") {
        errors.push(`${field} must be a number`);
      } else if (definition.type === "boolean" && typeof fieldValue !== "boolean") {
        errors.push(`${field} must be a boolean`);
      } else if (definition.type === "array" && !Array.isArray(fieldValue)) {
        errors.push(`${field} must be an array`);
      } else if (definition.type === "object" &&
                 (fieldValue === null || typeof fieldValue !== "object" || Array.isArray(fieldValue))) {
        errors.push(`${field} must be an object`);
      }
    }
    if (errors.length > 0) throw new ApiSchemaError(errors.join("; "));
    return true;
  }
}
