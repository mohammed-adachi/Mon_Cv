import { createFileRoute, redirect } from "@tanstack/react-router";
import { RegisterPage } from "@/features/auth/pages/register";

export const Route = createFileRoute("/auth/register")({
	beforeLoad: () => {
		throw redirect({ to: "/dashboard", replace: true });
	},
});
