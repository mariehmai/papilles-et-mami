/**
 * Fly's proxy sets fly-client-ip itself, so it can't be forged by the caller.
 * x-forwarded-for can be, and is only a fallback for setups without that proxy.
 */
export function getClientIp(request: Request): string {
  const flyClientIp = request.headers.get("fly-client-ip");
  if (flyClientIp) {
    return flyClientIp;
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return "anonymous";
}
