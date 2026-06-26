import { SmartCoercionPlugin } from "@orpc/json-schema";
import { OpenAPIGenerator } from "@orpc/openapi";
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { onError } from "@orpc/server";
import { BatchHandlerPlugin, RequestHeadersPlugin, StrictGetMethodPlugin } from "@orpc/server/plugins";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import router from "@reactive-resume/api/routers";
import { env } from "@reactive-resume/env/server";
import { resumeDataSchema } from "@reactive-resume/schema/resume/data";
import { appVersion } from "../app-version";
import { mergeResponseHeaders } from "../http/headers";
import { getRequestLocale } from "../rpc/locale";

let initialized = false;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let handler: OpenAPIHandler<any>;
let generator: OpenAPIGenerator;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let mergedRouter: any;

async function ensureOpenAPI() {
	if (initialized) return;
	initialized = true;

	const { downloadResumePdfProcedure } = await import("@reactive-resume/api/features/resume/export");

	mergedRouter = {
		...router,
		resume: {
			...router.resume,
			downloadPdf: downloadResumePdfProcedure,
		},
	};

	handler = new OpenAPIHandler(mergedRouter, {
		plugins: [
			new BatchHandlerPlugin(),
			new RequestHeadersPlugin(),
			new StrictGetMethodPlugin(),
			new SmartCoercionPlugin({ schemaConverters: [new ZodToJsonSchemaConverter()] }),
		],
		interceptors: [onError((error) => console.error("[OpenAPI]", error))],
	});

	generator = new OpenAPIGenerator({ schemaConverters: [new ZodToJsonSchemaConverter()] });
}

export async function handleOpenApi(request: Request) {
	await ensureOpenAPI();

	if (request.method === "GET" && (request.url.endsWith("/spec.json") || request.url.endsWith("/spec"))) {
		const spec = await generator.generate(mergedRouter, {
			info: {
				title: "MonCV",
				version: appVersion,
				license: { name: "MIT" },
				contact: { name: "MonCV Support", email: "contact@moncv.app" },
			},
			servers: [{ url: `${env.APP_URL}/api/openapi` }],
			commonSchemas: { ResumeData: { schema: resumeDataSchema } },
			components: {
				securitySchemes: {
					apiKey: {
						type: "apiKey",
						name: "x-api-key",
						in: "header",
						description: "The API key to authenticate requests.",
					},
				},
			},
			security: [{ apiKey: [] }],
			filter: ({ contract }) => !contract["~orpc"].route.tags?.includes("Internal"),
		});

		return Response.json(spec);
	}

	const resHeaders = new Headers();
	const { response } = await handler.handle(request, {
		prefix: "/api/openapi",
		context: { locale: getRequestLocale(request), reqHeaders: request.headers, resHeaders },
	});

	if (!response) return new Response("NOT_FOUND", { status: 404 });
	return mergeResponseHeaders(response, resHeaders);
}
