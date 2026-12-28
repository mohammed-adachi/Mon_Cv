import { createRouter } from "@tanstack/react-router";
import { ErrorScreen } from "./components/layout/error-screen";
import { LoadingScreen } from "./components/layout/loading-screen";
import { NotFoundScreen } from "./components/layout/not-found-screen";
import { getSession } from "./libs/auth/session";
import { apiUrl, isAndroid, isTauri } from "./libs/is-tauri";
import { getLocale, loadLocale } from "./libs/locale";
import { client, orpc } from "./libs/orpc/client";
import { getQueryClient } from "./libs/query/client";
import { withStartupTimeout } from "./libs/startup-timeout";
import { getTheme } from "./libs/theme";
import { routeTree } from "./routeTree.gen";

export const getRouter = async () => {
	const queryClient = getQueryClient();
	const mobile = import.meta.env.MODE === "android" || (isTauri() && isAndroid());
	const theme = getTheme();
	const locale = getLocale();

	await loadLocale(locale);

	if (mobile) {
		const healthUrl = apiUrl("/api/health");
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 8000);
		try {
			const response = await fetch(healthUrl, { signal: controller.signal, cache: "no-store" });
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const health = await response.json();
			if (health.status !== "healthy") throw new Error("Serveur non opérationnel");
		} catch (error) {
			throw new Error(`API indisponible : ${healthUrl}. Vérifiez HTTPS, CSP, CORS et la connexion. ${String(error)}`);
		} finally {
			clearTimeout(timer);
		}
	}

	const [session, flags] = await Promise.all([
		withStartupTimeout(() => getSession(mobile), "Better Auth"),
		withStartupTimeout((signal) => client.flags.get(undefined, { signal }), "oRPC flags"),
	]);

	const router = createRouter({
		routeTree,
		scrollRestoration: true,
		defaultViewTransition: !mobile,
		defaultStructuralSharing: true,
		defaultErrorComponent: ErrorScreen,
		defaultPendingComponent: LoadingScreen,
		defaultPendingMs: mobile ? 0 : 1000,
		defaultNotFoundComponent: NotFoundScreen,
		context: { orpc, queryClient, theme, locale, session, flags },
	});

	return router;
};
