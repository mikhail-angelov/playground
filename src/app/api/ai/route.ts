import { NextRequest, NextResponse } from "next/server";
import { screenUser } from "@/app/api/account";
import { makeAiRequest } from "@/services/aiService";

export async function POST(req: NextRequest) {
  try {
    const { prompt, history, files, accountId } = await req.json();
    const user = await screenUser(accountId);
    if (user instanceof Response) return user;
    const controller = new AbortController();
    const signal = AbortSignal.any([req.signal, controller.signal, AbortSignal.timeout(120_000)]);
    const chatStream = makeAiRequest({ userId: user.id, prompt, history, files, signal });
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async pull(target) {
        try {
          const chunk = await chatStream.next();
          if (signal.aborted) throw signal.reason;
          const content = chunk.done ? "[DONE]" : chunk.value;
          target.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
          if (chunk.done) target.close();
        } catch {
          controller.abort();
          target.error(new Error("Generation interrupted."));
        }
      },
      async cancel() {
        controller.abort();
        await chatStream.return(undefined);
      },
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch {
    console.error("ai_request_failed");
    return new NextResponse(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}
