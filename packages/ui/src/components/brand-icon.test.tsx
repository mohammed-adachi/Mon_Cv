import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandIcon } from "./brand-icon";

describe("BrandIcon", () => {
	it("renders MonCV text", () => {
		render(<BrandIcon />);
		expect(screen.getByText("MonCV")).toBeInTheDocument();
	});

	it("renders as a span element", () => {
		render(<BrandIcon />);
		const el = screen.getByText("MonCV");
		expect(el.tagName).toBe("SPAN");
	});

	it("merges custom className", () => {
		render(<BrandIcon className="my-custom" />);
		expect(screen.getByText("MonCV")).toHaveClass("my-custom");
	});

	it("has bold font class", () => {
		render(<BrandIcon />);
		expect(screen.getByText("MonCV")).toHaveClass("font-bold");
	});
});
