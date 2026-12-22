import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "@/theme/theme";
import { LandingHero } from "./LandingHero";
import { LandingFooter } from "./LandingFooter";

const settings = vi.hoisted(() => ({ demo: false, hasTerms: true }));

vi.mock("@/config/environment", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/config/environment")>()),
  get IS_DEMO() {
    return settings.demo;
  },
}));

vi.mock("@/api/query/termsConditions", () => ({
  useTermsConditionsFileLink: () => ({
    href: "/terms.pdf",
    isAvailable: settings.hasTerms,
  }),
}));

function renderLanding() {
  render(
    <ThemeProvider theme={theme}>
      <LandingHero />
      <LandingFooter />
    </ThemeProvider>
  );
}

describe("LandingHero demo notice", () => {
  beforeEach(() => {
    settings.demo = false;
    settings.hasTerms = true;
  });

  it("omits demo warnings in production while retaining the footer terms link", () => {
    renderLanding();

    expect(screen.queryByText("Ambiente demo")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", {
        name: "Aviso de ambiente de demostración",
      })
    ).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Huella Latam" })).toBeVisible();
    expect(
      within(screen.getByRole("contentinfo")).getByRole("link", {
        name: "Términos y Condiciones",
      })
    ).toHaveAttribute("href", "/terms.pdf");
  });

  it("retains both demo warnings and the terms link when the demo flag is enabled", () => {
    settings.demo = true;
    renderLanding();

    expect(screen.getByText("Ambiente demo")).toBeVisible();
    const notice = screen.getByRole("region", {
      name: "Aviso de ambiente de demostración",
    });
    expect(notice).toHaveTextContent("No es un sistema de reporte oficial");
    expect(notice).toHaveTextContent(
      "no ingresar datos reales, sensibles o confidenciales"
    );
    expect(
      within(notice).getByRole("link", { name: "Términos y Condiciones" })
    ).toHaveAttribute("href", "/terms.pdf");
  });

  it("retains the demo warning when no current terms document exists", () => {
    settings.demo = true;
    settings.hasTerms = false;
    renderLanding();

    const notice = screen.getByRole("region", {
      name: "Aviso de ambiente de demostración",
    });
    expect(notice).toBeVisible();
    expect(within(notice).getByText("Términos y Condiciones")).toBeVisible();
    expect(within(notice).queryByRole("link")).not.toBeInTheDocument();
  });
});
