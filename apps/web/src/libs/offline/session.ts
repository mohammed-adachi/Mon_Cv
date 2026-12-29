import type { AuthSession } from "@reactive-resume/auth/types";

// Presentation identity only: no remote account, real token or authentication.
export const offlineSession = {
	user: {
		id: "moncv-local",
		name: "FreeCV local",
		email: "local@moncv.invalid",
		emailVerified: true,
		image: null,
		username: "local",
		displayUsername: "FreeCV local",
		twoFactorEnabled: false,
		createdAt: new Date(0),
		updatedAt: new Date(0),
		banned: false,
		role: "user",
	},
	session: {
		id: "offline",
		userId: "moncv-local",
		expiresAt: new Date("9999-12-31"),
		createdAt: new Date(0),
		updatedAt: new Date(0),
		token: "",
		ipAddress: null,
		userAgent: null,
	},
} satisfies AuthSession;
