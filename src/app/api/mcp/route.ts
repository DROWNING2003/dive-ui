import { handleMcpRequest, type JsonRpcRequest } from "@/lib/mcp-core";
import { SITE_URL } from "@/lib/site";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return Response.json(
    {
      name: "dive-ui-mcp",
      version: "0.1.0",
      transport: "streamable-http",
      endpoint: `${SITE_URL}/api/mcp`,
      llmsTxt: `${SITE_URL}/llms.txt`,
      registry: `${SITE_URL}/r/registry.json`,
      tools: [
        "list_components",
        "search_components",
        "get_component",
        "get_project_setup",
      ],
    },
    { headers: CORS_HEADERS },
  );
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();

    if (Array.isArray(payload)) {
      const responses = (
        await Promise.all(
          payload.map((item) => handleMcpRequest(item as JsonRpcRequest)),
        )
      ).filter((r) => r !== null);

      if (responses.length === 0) {
        return new Response(null, { status: 202, headers: CORS_HEADERS });
      }
      return Response.json(responses, { headers: CORS_HEADERS });
    }

    const response = await handleMcpRequest(payload as JsonRpcRequest);
    if (response === null) {
      return new Response(null, { status: 202, headers: CORS_HEADERS });
    }
    return Response.json(response, { headers: CORS_HEADERS });
  } catch {
    return Response.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      },
      { status: 400, headers: CORS_HEADERS },
    );
  }
}
