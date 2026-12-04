// "/api/titles/tt0111161" -> "tt0111161"
export function idFromUri(uri: string): string {
  const id = uri.split("/").pop();
  if (!id) throw new Error(`Cannot read id from URI: ${uri}`);
  return id;
}