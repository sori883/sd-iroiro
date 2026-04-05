export function parseImageId(input: string): number {
  const num = Number(input);
  if (Number.isInteger(num) && num > 0) return num;

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new Error(`Invalid URL: ${input}`);
  }

  // https://civitai.com/images/12345
  const imageMatch = url.pathname.match(/\/images\/(\d+)/);
  if (imageMatch) return Number(imageMatch[1]);

  throw new Error(`Could not extract image ID from URL: ${input}`);
}
