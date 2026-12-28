// SPA session lookup. This stays in apps/web because @reactive-resume/auth is server-only.

import type { AuthSession } from "@reactive-resume/auth/types";
import { authClient } from "./client";

export const getSession = async (strict = false): Promise<AuthSession | null> => {
	const { data, error } = await authClient.getSession();
	if (error) {
		if (strict) throw new Error(`Better Auth : ${error.message || error.statusText || error.status}`);
		return null;
	}
	return data as AuthSession;
};
