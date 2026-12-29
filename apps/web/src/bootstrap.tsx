import type { ReactNode } from "react";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { RouterProvider } from "@tanstack/react-router";
import { Component, useEffect } from "react";
import ReactDOM from "react-dom/client";
import { getRouter } from "./router";
import "./index.css";
import "./android.css";
import { isOfflineMode } from "./libs/is-tauri";

type BoundaryProps = { children: ReactNode };
type BoundaryState = { error: Error | null };

class StartupErrorBoundary extends Component<BoundaryProps, BoundaryState> {
	state: BoundaryState = { error: null };

	static getDerivedStateFromError(error: Error): BoundaryState {
		return { error };
	}

	componentDidCatch(error: Error) {
		console.error("[FreeCV render]", error);
	}

	render() {
		if (!this.state.error) return this.props.children;
		return (
			<main style={{ padding: 24, color: "#fafafa", background: "#09090B", minHeight: "100vh" }}>
				<h1>FreeCV — erreur de rendu</h1>
				<p style={{ overflowWrap: "anywhere" }}>{this.state.error.message}</p>
				<button type="button" onClick={() => window.location.reload()}>
					Réessayer
				</button>
			</main>
		);
	}
}

function Ready({ children }: BoundaryProps) {
	useEffect(() => window.MonCVBoot?.ready(), []);
	return children;
}

export async function mount() {
	if (isOfflineMode()) document.documentElement.dataset.moncv = "android";
	const rootElement = document.getElementById("app");
	if (!rootElement) throw new Error("Root element not found");

	const router = await getRouter();
	const root = ReactDOM.createRoot(rootElement);
	root.render(
		<Ready>
			<StartupErrorBoundary>
				<I18nProvider i18n={i18n}>
					<RouterProvider router={router} />
				</I18nProvider>
			</StartupErrorBoundary>
		</Ready>,
	);
}
