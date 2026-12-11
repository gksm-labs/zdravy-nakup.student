export function validateDefense(text) {
  const trimmed = text.trim();
  const sentences = trimmed.match(/[.!?…]+/g)?.length ?? 0;
  return {
    sentences,
    length: trimmed.length,
    valid: sentences >= 2 && trimmed.length >= 40,
  };
}
