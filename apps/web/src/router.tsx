import { createRouter } from "@tanstack/react-router";
import { ErrorScreen } from "./components/layout/error-screen";
import { LoadingScreen } from "./components/layout/loading-screen";
import { NotFoundScreen } from "./components/layout/not-found-screen";
import { getSession } from "./libs/auth/session";
import { isOfflineMode } from "./libs/is-tauri";
import { getLocale, loadLocale } from "./libs/locale";
import { offlineFlags } from "./libs/offline/client";
import { openOfflineDatabase } from "./libs/offline/database";
import { loadOfflineFonts } from "./libs/offline/fonts";
import { offlineSession } from "./libs/offline/session";
import { client, orpc } from "./libs/orpc/client";
import { getQueryClient } from "./libs/query/client";
import { withStartupTimeout } from "./libs/startup-timeout";
import { getTheme } from "./libs/theme";
import { routeTree } from "./routeTree.gen";

export const getRouter = async () => {
	const queryClient = getQueryClient();
	const mobile = isOfflineMode();
	const theme = getTheme();
	const locale = getLocale();

	await loadLocale(locale);
	if (mobile) {
		await withStartupTimeout(() => openOfflineDatabase(), "SQLite locale", 15000);
		await loadOfflineFonts();
	}
	const [session, flags] = mobile
		? [offlineSession, offlineFlags]
		: await Promise.all([
				withStartupTimeout(() => getSession(), "Better Auth"),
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
