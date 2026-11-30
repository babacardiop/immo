import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { HomeSearch } from "./home-search";

describe("HomeSearch", () => {
  it("submits to the sale catalogue by default with real field names", () => {
    const { container } = render(<HomeSearch />);
    const form = container.querySelector("form")!;
    expect(form.getAttribute("action")).toBe("/acheter");
    expect(form.getAttribute("method")).toBe("get");
    for (const name of ["propertyType", "city", "quartier", "priceMax"]) {
      expect(form.querySelector(`[name="${name}"]`)).not.toBeNull();
    }
    expect(screen.getByRole("button", { name: /rechercher/i })).toHaveAttribute(
      "type",
      "submit",
    );
  });

  it("switches to the rental catalogue", async () => {
    const { container } = render(<HomeSearch />);
    await userEvent.click(screen.getByRole("radio", { name: /louer/i }));
    expect(container.querySelector("form")!.getAttribute("action")).toBe("/louer");
    expect(screen.getByText(/loyer max/i)).toBeInTheDocument();
  });
});
