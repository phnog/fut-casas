import { OpenAPIHono, type z } from "@hono/zod-openapi";
import { errorSchema } from "@fut-casas/shared";

export const jsonContent = <T extends z.ZodType>(schema: T, description: string) => ({
  content: { "application/json": { schema } },
  description,
});

export const jsonBody = <T extends z.ZodType>(schema: T) => ({
  content: { "application/json": { schema } },
  required: true,
});

export const errorResponse = (description: string) => jsonContent(errorSchema, description);

export const protectedRoute = { security: [{ cookieAuth: [] }] };

export const commonErrors = {
  400: errorResponse("Dados inválidos"),
  401: errorResponse("Não autenticado"),
};

// Toda validação que falha vira { error: "validation_error", message }.
export const createRouter = () =>
  new OpenAPIHono({
    defaultHook: (result, c) => {
      if (!result.success) {
        return c.json(
          { error: "validation_error", message: result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") },
          400,
        );
      }
    },
  });
