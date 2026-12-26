/**
 * The request body as text, or null if it is larger than `maxBytes`. Stops
 * reading at the limit, because Content-Length can be missing or wrong.
 */
export async function readText(
  request: Request,
  maxBytes: number,
): Promise<string | null> {
  if (Number(request.headers.get('content-length')) > maxBytes) return null;
  if (!request.body) return '';

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks).toString('utf-8');
    size += value.byteLength;
    if (size > maxBytes) {
      // Don't wait: the sender may never finish.
      void reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
}
