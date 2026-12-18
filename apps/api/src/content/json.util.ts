/** Extract a JSON object from LLM output: tolerates fences, prose around it, trailing commas. */
export function parseLlmJson<T = Record<string, unknown>>(text: string): T {
  let s = (text || '').trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  const start = s.indexOf('{');
  const end = s.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) throw new Error('Model response contained no JSON object');
  const body = s.slice(start, end + 1);
  try {
    return JSON.parse(body) as T;
  } catch {
    const cleaned = body.replace(/,\s*([}\]])/g, '$1').replace(/[\u0000-\u001f]+/g, (m) => (m === '\n' || m === '\r' || m === '\t' ? m : ' '));
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      // escape raw newlines that appear inside strings
      const fixed = cleaned.replace(/"((?:[^"\\]|\\.)*)"/g, (_m, inner: string) => `"${inner.replace(/\n/g, '\\n').replace(/\r/g, '').replace(/\t/g, '\\t')}"`);
      return JSON.parse(fixed) as T;
    }
  }
}
