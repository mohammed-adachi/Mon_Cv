import type { RouterClient } from "@orpc/server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { onError } from "@orpc/client";
import { createRouterClient } from "@orpc/server";
import router from "@reactive-resume/api/routers";
import { MCP_TOOL_NAME, registerPrompts, registerResources } from "@reactive-resume/mcp";
import { appVersion } from "../app-version";
import { getRequestLocale } from "../rpc/locale";

let _registerTools: typeof import("@reactive-resume/mcp/tools")["registerTools"] | undefined;

async function getRegisterTools() {
	if (!_registerTools) {
		const mod = await import("@reactive-resume/mcp/tools");
		_registerTools = mod.registerTools;
	}
	return _registerTools;
}

function createRequestClient(request: Request): RouterClient<typeof router> {
	return createRouterClient(router, {
		interceptors: [
			onError((error) => {
				console.error("[MCP oRPC]", error);
			}),
		],
		context: () => ({
			locale: getRequestLocale(request),
			reqHeaders: request.headers,
			resHeaders: new Headers(),
		}),
	});
}

export async function createMcpServer(request: Request) {
	const server = new McpServer(
		{
			name: "reactive-resume",
			version: appVersion,
			title: "MonCV",
			websiteUrl: "http://localhost:3000",
			description:
				"MonCV is a free and open-source resume builder. Use this MCP server to interact with your resume using an LLM of your choice.",
			icons: [
				{
					src: "http://localhost:3000/icon/light.svg",
					mimeType: "image/svg+xml",
					theme: "light",
				},
				{
					src: "http://localhost:3000/icon/dark.svg",
					mimeType: "image/svg+xml",
					theme: "dark",
				},
			],
		},
		{
			instructions: [
				"You are connected to MonCV over MCP.",
				"Authenticate with OAuth (recommended) or an API key (`x-api-key`).",
				`Discover resume IDs with \`${MCP_TOOL_NAME.listResumes}\` (not \`resources/list\`).`,
				`List distinct tags with \`${MCP_TOOL_NAME.listResumeTags}\`.`,
				`Read schema at \`resume://_meta/schema\`; read resume JSON via \`resume://{id}\` or \`${MCP_TOOL_NAME.getResume}\`.`,
				`Apply body edits with JSON Patch through \`${MCP_TOOL_NAME.patchResume}\`.`,
				`Change name, slug, tags, or public visibility with \`${MCP_TOOL_NAME.updateResume}\` (returns canonical share URL; anonymous access only when \`isPublic\` is true; passwords are managed in the web app only).`,
				`Create short-lived authenticated PDF download URLs with \`${MCP_TOOL_NAME.downloadResumePdf}\`.`,
				`Import full ResumeData JSON with \`${MCP_TOOL_NAME.importResume}\`; read saved AI analysis with \`${MCP_TOOL_NAME.getResumeAnalysis}\`.`,
			].join(" "),
		},
	);

	const client = createRequestClient(request);
	registerResources(server, client);

	const registerTools = await getRegisterTools();
	registerTools(server, client, request.headers);

	registerPrompts(server);

	return server;
}
