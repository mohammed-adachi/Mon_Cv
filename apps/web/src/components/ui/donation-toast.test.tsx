// @vitest-environment happy-dom

import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DonationToast } from "./donation-toast";

describe("DonationToast", () => {
	it("renders null (donation toast is disabled)", () => {
		const { container } = render(<DonationToast />);
		expect(container.innerHTML).toBe("");
	});
});
