import { createFileRoute, redirect } from "@tanstack/react-router";
import { LoginPage } from "@/features/auth/pages/login";

export const Route = createFileRoute("/auth/login")({
	beforeLoad: () => {
		throw redirect({ to: "/dashboard", replace: true });
	},
});
