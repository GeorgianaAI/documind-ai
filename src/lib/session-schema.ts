import { z } from "zod";

// The session ID is used as the Upstash Vector namespace, which ends up in the
// request URL. Allow only what `useSessionId` generates (UUID or base36).
export const SessionIdSchema = z.string().regex(/^[A-Za-z0-9-]{1,64}$/);
