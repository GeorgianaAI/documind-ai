// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

const upsert = vi.fn();

vi.mock("@/lib/ai/helpers", () => ({
  embeddings: { embedDocuments: async (chunks: string[]) => chunks.map(() => [0.1]) },
  getNamespace: () => ({ upsert }),
}));

import { ingestPdfForSession } from "./rag-engine";

// Smallest valid one-page PDF showing `text` (no parentheses or backslashes).
function buildPdf(text: string): Buffer {
  const content = `BT /F1 12 Tf 72 700 Td (${text}) Tj ET`;
  const objects = [
    "<</Type/Catalog/Pages 2 0 R>>",
    "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>",
    `<</Length ${content.length}>>\nstream\n${content}\nendstream`,
    "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((object, i) => {
    const offset = pdf.length;
    pdf += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  const entries = offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `xref\n0 6\n0000000000 65535 f \n${entries}`;
  pdf += `trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;

  // Copy out of Node's shared buffer pool, as the route's Buffer.from(arrayBuffer) does.
  return Buffer.from(new Uint8Array(Buffer.from(pdf)).buffer);
}

describe("ingestPdfForSession", () => {
  beforeEach(() => upsert.mockClear());

  it.each([
    "The moon is Neon Pink.",
    "The result is 100% certain.",
    "Open the file named annual%20report today.",
  ])("stores the PDF text unchanged: %s", async (text) => {
    await ingestPdfForSession(buildPdf(text), "k3j9x0q2mz");

    expect(upsert.mock.calls[0][0][0].metadata.text).toContain(text);
  });
});
