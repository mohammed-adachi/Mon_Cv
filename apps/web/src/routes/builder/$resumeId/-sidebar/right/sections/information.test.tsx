// @vitest-environment happy-dom

import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";

type SectionBaseProps = {
	children: React.ReactNode;
};

vi.mock("../shared/section-base", () => ({
	SectionBase: ({ children }: SectionBaseProps) => <div>{children}</div>,
}));

const { InformationSectionBuilder } = await import("./information");

beforeAll(() => {
	i18n.loadAndActivate({ locale: "en", messages: {} });
});

const renderInfo = () =>
	render(
		<I18nProvider i18n={i18n}>
			<InformationSectionBuilder />
		</I18nProvider>,
	);

describe("InformationSectionBuilder", () => {
	it("renders the donation prompt", () => {
		renderInfo();
		expect(screen.getByText("Support the app by doing what you can!")).toBeInTheDocument();
		expect(screen.getByText("Support FreeCV")).toBeInTheDocument();
	});

	it("renders external resource labels (docs, source, bugs, translations, sponsors)", () => {
		renderInfo();
		const labels = ["Documentation", "Source Code", "Report a Bug", "Translations", "Sponsors"];
		for (const label of labels) {
			expect(screen.getByText(label), label).toBeInTheDocument();
		}
	});
});
