// @vitest-environment happy-dom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";

vi.stubGlobal("__APP_VERSION__", "9.9.9");

i18n.loadAndActivate({ locale: "en", messages: {} });

const { Footer } = await import("./footer");

const renderFooter = () =>
	render(
		<I18nProvider i18n={i18n}>
			<Footer />
		</I18nProvider>,
	);

describe("Footer", () => {
	it("renders the brand icon and name", () => {
		const { container } = renderFooter();
		const text = container.textContent ?? "";
		expect(text).toContain("FreeCV");
	});

	it("includes FreeCV version copy via Copyright", () => {
		renderFooter();
		expect(screen.getByText(/FreeCV v9\.9\.9/)).toBeInTheDocument();
	});
});
