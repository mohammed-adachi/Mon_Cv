import { m } from "motion/react";
import { PasskeysSection } from "./components/passkeys";
import { PasswordSection } from "./components/password";
import { TwoFactorSection } from "./components/two-factor";

export function AuthenticationSettingsPage() {
	return (
		<m.div
			initial={{ opacity: 0, y: -20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.25, ease: "easeOut" }}
			className="grid max-w-xl gap-4 will-change-[transform,opacity]"
		>
			<PasswordSection />

			<TwoFactorSection />

			<PasskeysSection />
		</m.div>
	);
}
