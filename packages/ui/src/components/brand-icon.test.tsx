import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandIcon } from "./brand-icon";

describe("BrandIcon", () => {
	it("renders FreeCV text", () => {
		render(<BrandIcon />);
		expect(screen.getByText("FreeCV")).toBeInTheDocument();
	});

	it("renders as a span element", () => {
		render(<BrandIcon />);
		const el = screen.getByText("FreeCV");
		expect(el.tagName).toBe("SPAN");
	});

	it("merges custom className", () => {
		render(<BrandIcon className="my-custom" />);
		expect(screen.getByText("FreeCV")).toHaveClass("my-custom");
	});

	it("has bold font class", () => {
		render(<BrandIcon />);
		expect(screen.getByText("FreeCV")).toHaveClass("font-bold");
	});
});
