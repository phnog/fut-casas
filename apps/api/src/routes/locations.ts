import { createRoute, z } from "@hono/zod-openapi";
import { idParamSchema, locationInputSchema, locationSchema, locationWithCountSchema } from "@fut-casas/shared";
import { prisma } from "../db.js";
import { commonErrors, createRouter, errorResponse, jsonBody, jsonContent, protectedRoute } from "../lib/openapi.js";

// Nomes são únicos sem diferenciar maiúsculas/minúsculas.
const nameTaken = (name: string, exceptId?: number) =>
  prisma.location.findFirst({
    where: { name: { equals: name, mode: "insensitive" }, ...(exceptId ? { id: { not: exceptId } } : {}) },
  });

const list = createRoute({
  method: "get",
  path: "/locations",
  tags: ["Locations"],
  summary: "Lista os locais, com a quantidade de dias finalizados em cada um",
  ...protectedRoute,
  responses: {
    200: jsonContent(z.array(locationWithCountSchema), "Locais em ordem alfabética"),
    401: commonErrors[401],
  },
});

const create = createRoute({
  method: "post",
  path: "/locations",
  tags: ["Locations"],
  summary: "Cria um local",
  ...protectedRoute,
  request: { body: jsonBody(locationInputSchema) },
  responses: {
    201: jsonContent(locationSchema, "Local criado"),
    ...commonErrors,
    409: errorResponse("Já existe um local com esse nome"),
  },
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
    409: errorResponse("Já existe um local com esse nome"),
  },
});

export const locationRoutes = createRouter()
  .openapi(list, async (c) => {
    const locations = await prisma.location.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { matchdays: { where: { finalizedAt: { not: null } } } } } },
    });
    return c.json(
      locations.map(({ _count, ...l }) => ({ ...l, matchdays: _count.matchdays })),
      200,
    );
  })
  .openapi(create, async (c) => {
    const data = c.req.valid("json");
    if (await nameTaken(data.name)) return c.json({ error: "name_already_exists" }, 409);
    const location = await prisma.location.create({ data });
    return c.json(location, 201);
  })
  .openapi(update, async (c) => {
    const { id } = c.req.valid("param");
    const found = await prisma.location.findUnique({ where: { id } });
    if (!found) return c.json({ error: "not_found" }, 404);
    const data = c.req.valid("json");
    if (await nameTaken(data.name, id)) return c.json({ error: "name_already_exists" }, 409);
    const location = await prisma.location.update({ where: { id }, data });
    return c.json(location, 200);
  });
