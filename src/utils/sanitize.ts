/**
 * Sanitize a string for safe insertion into HTML.
 * Prevents XSS attacks by escaping HTML special characters.
 */
export function escapeHtml(str: string): string {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}
