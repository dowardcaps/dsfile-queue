import { ConverterMissingError, convertWordToPdf } from "@/lib/server/convertDocx";

export const runtime = "nodejs";
export const maxDuration = 120;

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("file");

  if (!(file instanceof File)) return jsonError("No file received.", 400);

  const lower = file.name.toLowerCase();
  const extension = lower.endsWith(".docx") ? "docx" : lower.endsWith(".doc") ? "doc" : null;
  if (!extension) return jsonError("Only .doc and .docx files can be converted.", 400);

  try {
    const pdf = await convertWordToPdf(Buffer.from(await file.arrayBuffer()), extension);
    return new Response(new Uint8Array(pdf), {
      headers: { "Content-Type": "application/pdf", "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof ConverterMissingError) return jsonError(error.message, 503);
    return jsonError(
      error instanceof Error ? error.message : "Conversion failed.",
      500,
    );
  }
}
