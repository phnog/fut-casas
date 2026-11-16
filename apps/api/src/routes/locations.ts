import { createRoute, z } from "@hono/zod-openapi";
import { idParamSchema, locationInputSchema, locationSchema } from "@fut-casas/shared";
import { prisma } from "../db.js";
import { commonErrors, createRouter, errorResponse, jsonBody, jsonContent, protectedRoute } from "../lib/openapi.js";

const list = createRoute({
  method: "get",
  path: "/locations",
  tags: ["Locations"],
  summary: "Lista os locais",
  ...protectedRoute,
  responses: { 200: jsonContent(z.array(locationSchema), "Locais em ordem alfabética"), 401: commonErrors[401] },
});

const create = createRoute({
  method: "post",
  path: "/locations",
  tags: ["Locations"],
  summary: "Cria um local",
  ...protectedRoute,
  request: { body: jsonBody(locationInputSchema) },
  responses: { 201: jsonContent(locationSchema, "Local criado"), ...commonErrors },
});

const update = createRoute({
  method: "patch",
  path: "/locations/{id}",
  tags: ["Locations"],
  summary: "Renomeia um local",
  ...protectedRoute,
  request: { params: idParamSchema, body: jsonBody(locationInputSchema) },
  responses: {
    200: jsonContent(locationSchema, "Local atualizado"),
    ...commonErrors,
    404: errorResponse("Local não encontrado"),
  },
});

export const locationRoutes = createRouter()
  .openapi(list, async (c) => {
    const locations = await prisma.location.findMany({ orderBy: { name: "asc" } });
    return c.json(locations, 200);
  })
  .openapi(create, async (c) => {
    const location = await prisma.location.create({ data: c.req.valid("json") });
    return c.json(location, 201);
  })
  .openapi(update, async (c) => {
    const { id } = c.req.valid("param");
    const found = await prisma.location.findUnique({ where: { id } });
    if (!found) return c.json({ error: "not_found" }, 404);
    const location = await prisma.location.update({ where: { id }, data: c.req.valid("json") });
    return c.json(location, 200);
  });
