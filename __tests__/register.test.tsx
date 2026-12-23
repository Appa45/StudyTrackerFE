import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import RegisterPage from "@/app/register/page";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

it("switches account type and validates an empty signup", async () => {
  const user = userEvent.setup();
  render(<RegisterPage />);
  expect(screen.getByRole("link", { name: "Login" })).toHaveAttribute("href", "/login");
  await user.click(screen.getByRole("radio", { name: /teacher/i }));
  await user.click(screen.getByRole("button", { name: "Create Teacher Account" }));
  expect(screen.getByText("Full name is required.")).toBeInTheDocument();
});

it("toggles signup password visibility independently", async () => {
  const user = userEvent.setup();
  render(<RegisterPage />);
  const password = screen.getByPlaceholderText("Create a password");
  const confirmation = screen.getByPlaceholderText("Re-enter your password");
  await user.click(screen.getByRole("button", { name: "Show password" }));
  expect(password).toHaveAttribute("type", "text");
  expect(confirmation).toHaveAttribute("type", "password");
  await user.click(screen.getByRole("button", { name: "Show confirm password" }));
  expect(confirmation).toHaveAttribute("type", "text");
});
