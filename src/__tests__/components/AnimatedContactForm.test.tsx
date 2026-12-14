import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";

// Mock next-intl. `rich` renders the copy followed by the `link` chunk, so the
// mailto fallback in the error notice is checkable.
vi.mock("next-intl", () => {
  const messages: Record<string, string> = {
    name: "Name",
    email: "Email",
    message: "Message",
    submit: "Send message",
    sending: "Sending...",
    success: "Message sent",
    successMessage: "Thank you!",
    sendAnother: "Send another message",
    errorTitle: "Your message did not send.",
    errorMessage: "Still in the form.",
    "error.nameRequired": "Name is required",
    "error.emailRequired": "Email is required",
    "error.emailInvalid": "Please enter a valid email",
    "error.messageRequired": "Message is required",
    "error.messageShort": "At least {min} characters",
  };
  const t = Object.assign(
    (key: string, values?: { min?: number }) =>
      (messages[key] ?? key).replace("{min}", String(values?.min ?? "{min}")),
    {
      rich: (
        key: string,
        values: { email: string; link: (chunks: React.ReactNode) => React.ReactNode }
      ) => (
        <>
          {messages[key] ?? key} {values.link(values.email)}
        </>
      ),
    }
  );
  return { useTranslations: () => t };
});

// Mock framer-motion
vi.mock("framer-motion");

import { AnimatedContactForm } from "@/components/ui/AnimatedContactForm";
import { siteConfig } from "@/config/site";

function changeInput(element: HTMLElement, value: string) {
  fireEvent.change(element, { target: { value } });
}

describe("AnimatedContactForm", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders form fields", () => {
    render(<AnimatedContactForm />);
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Message")).toBeInTheDocument();
  });

  it("renders submit button", () => {
    render(<AnimatedContactForm />);
    expect(screen.getByText("Send message")).toBeInTheDocument();
  });

  it("shows name validation error on blur when empty", () => {
    render(<AnimatedContactForm />);
    const nameInput = screen.getByLabelText("Name");
    fireEvent.focus(nameInput);
    fireEvent.blur(nameInput);
    expect(screen.getByText("Name is required")).toBeInTheDocument();
  });

  it("shows email validation error for invalid email on submit", async () => {
    render(<AnimatedContactForm />);
    // Fill name and message but use invalid email
    changeInput(screen.getByLabelText("Name"), "John");
    changeInput(screen.getByLabelText("Email"), "invalid");
    changeInput(screen.getByLabelText("Message"), "This is a long enough message");

    fireEvent.submit(screen.getByLabelText("Name").closest("form")!);

    await waitFor(() => {
      expect(screen.getByText("Please enter a valid email")).toBeInTheDocument();
    });
  });

  it("shows message too short error on submit", async () => {
    render(<AnimatedContactForm />);
    changeInput(screen.getByLabelText("Name"), "John");
    changeInput(screen.getByLabelText("Email"), "john@example.com");
    changeInput(screen.getByLabelText("Message"), "short");

    fireEvent.submit(screen.getByLabelText("Name").closest("form")!);

    await waitFor(() => {
      expect(screen.getByText("At least 10 characters")).toBeInTheDocument();
    });
  });

  it("does not show errors when all fields are valid", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    render(<AnimatedContactForm />);
    changeInput(screen.getByLabelText("Name"), "John");
    changeInput(screen.getByLabelText("Email"), "john@example.com");
    changeInput(screen.getByLabelText("Message"), "This is a valid message");

    fireEvent.submit(screen.getByLabelText("Name").closest("form")!);

    await waitFor(() => {
      expect(screen.queryByText("Name is required")).not.toBeInTheDocument();
      expect(screen.queryByText("Email is required")).not.toBeInTheDocument();
      expect(screen.queryByText("Message is required")).not.toBeInTheDocument();
    });
  });

  it("validates all fields on submit", () => {
    render(<AnimatedContactForm />);
    const submitButton = screen.getByRole("button", { name: "Send message" });
    fireEvent.click(submitButton);

    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Message is required")).toBeInTheDocument();
  });

  it("submits form successfully", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    render(<AnimatedContactForm />);

    changeInput(screen.getByLabelText("Name"), "John Doe");
    changeInput(screen.getByLabelText("Email"), "john@example.com");
    changeInput(screen.getByLabelText("Message"), "Hello, this is a test message!");

    fireEvent.submit(screen.getByLabelText("Name").closest("form")!);

    await waitFor(() => {
      expect(screen.getByText("Message sent")).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenCalledWith("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "John Doe",
        email: "john@example.com",
        message: "Hello, this is a test message!",
        company: "",
      }),
    });
  });

  it("shows a failure inline, keeps what was typed, and offers the email", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
    });
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(<AnimatedContactForm />);

    changeInput(screen.getByLabelText("Name"), "John Doe");
    changeInput(screen.getByLabelText("Email"), "john@example.com");
    changeInput(screen.getByLabelText("Message"), "Hello, this is a test message!");

    fireEvent.submit(screen.getByLabelText("Name").closest("form")!);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Your message did not send.");
    expect(
      screen.getByRole("link", { name: siteConfig.links.email })
    ).toHaveAttribute("href", `mailto:${siteConfig.links.email}`);

    // Nothing was lost, and the submit button is right there to retry.
    expect(screen.getByLabelText<HTMLInputElement>("Name").value).toBe("John Doe");
    expect(screen.getByLabelText<HTMLTextAreaElement>("Message").value).toBe(
      "Hello, this is a test message!"
    );
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
  });

  it("links each error to its field and marks the field invalid", () => {
    render(<AnimatedContactForm />);
    const nameInput = screen.getByLabelText("Name");
    expect(nameInput).not.toHaveAttribute("aria-invalid");

    fireEvent.blur(nameInput);
    expect(nameInput).toHaveAttribute("aria-invalid", "true");
    expect(nameInput).toHaveAttribute("aria-describedby", "name-error");
    expect(document.getElementById("name-error")).toHaveTextContent("Name is required");
  });

  it("caps each field at the length the API accepts and hints autofill", () => {
    render(<AnimatedContactForm />);
    expect(screen.getByLabelText("Name")).toHaveAttribute("maxLength", "100");
    expect(screen.getByLabelText("Email")).toHaveAttribute("maxLength", "200");
    expect(screen.getByLabelText("Message")).toHaveAttribute("maxLength", "5000");
    expect(screen.getByLabelText("Name")).toHaveAttribute("autoComplete", "name");
    expect(screen.getByLabelText("Email")).toHaveAttribute("autoComplete", "email");
  });

  it("clears a field error after correcting it, with no separate valid style", () => {
    render(<AnimatedContactForm />);
    const nameInput = screen.getByLabelText("Name");

    // Blur while empty: error shows and the input gets the red invalid style.
    fireEvent.focus(nameInput);
    fireEvent.blur(nameInput);
    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(nameInput.className).toContain("border-red-700");

    // Typing re-validates on change (field is touched) and clears the error;
    // a valid field looks like an untouched one.
    changeInput(nameInput, "John");
    expect(screen.queryByText("Name is required")).not.toBeInTheDocument();
    expect(nameInput.className).toContain("border-zinc-500");
    expect(nameInput.className).not.toContain("green");
  });

  it("validates the email field on blur: empty, invalid, then valid", () => {
    render(<AnimatedContactForm />);
    const email = screen.getByLabelText("Email");

    fireEvent.focus(email);
    fireEvent.blur(email);
    expect(screen.getByText("Email is required")).toBeInTheDocument();

    // Touched, so each change re-validates through validateField.
    changeInput(email, "not-an-email");
    expect(screen.getByText("Please enter a valid email")).toBeInTheDocument();

    changeInput(email, "john@example.com");
    expect(
      screen.queryByText("Please enter a valid email")
    ).not.toBeInTheDocument();
  });

  it("validates the message field on blur: empty, too short, then valid", () => {
    render(<AnimatedContactForm />);
    const message = screen.getByLabelText("Message");

    fireEvent.focus(message);
    fireEvent.blur(message);
    expect(screen.getByText("Message is required")).toBeInTheDocument();

    // The error states the rule, not just that it was broken.
    changeInput(message, "short");
    expect(screen.getByText("At least 10 characters")).toBeInTheDocument();

    changeInput(message, "This is a sufficiently long message");
    expect(screen.queryByText("At least 10 characters")).not.toBeInTheDocument();
  });
});

describe("AnimatedContactForm submission lifecycle", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  // Drain pending microtasks (e.g. the awaited fetch continuation) while fake
  // timers are active. Fake timers do not stall the microtask queue, so a bare
  // resolved promise still flushes the async submit handler's tail.
  async function flushMicrotasks() {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  function fillValidFields() {
    changeInput(screen.getByLabelText("Name"), "John Doe");
    changeInput(screen.getByLabelText("Email"), "john@example.com");
    changeInput(
      screen.getByLabelText("Message"),
      "Hello, this is a test message!"
    );
  }

  it("keeps the success notice up, focused, until the visitor asks for a new form", async () => {
    vi.useFakeTimers();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    render(<AnimatedContactForm />);
    fillValidFields();

    await act(async () => {
      fireEvent.submit(screen.getByLabelText("Name").closest("form")!);
    });
    await flushMicrotasks();

    const heading = screen.getByRole("heading", { name: "Message sent" });
    expect(screen.getByRole("status")).toContainElement(heading);
    expect(heading).toHaveFocus();
    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByText("Message sent")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Send another message" }));
    expect(screen.getByLabelText<HTMLInputElement>("Name").value).toBe("");
    expect(screen.getByLabelText<HTMLInputElement>("Email").value).toBe("");
    expect(screen.getByLabelText<HTMLTextAreaElement>("Message").value).toBe("");
  });

  it("keeps a failure notice up until the retry succeeds", async () => {
    global.fetch = vi
      .fn()
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ success: true }) });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<AnimatedContactForm />);
    fillValidFields();

    await act(async () => {
      fireEvent.submit(screen.getByLabelText("Name").closest("form")!);
    });
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    });
    expect(await screen.findByText("Message sent")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the sending label and disables inputs while the request is pending", async () => {
    let resolveFetch: (value: { ok: boolean; json: () => Promise<unknown> }) => void = () => {};
    const pending = new Promise<{ ok: boolean; json: () => Promise<unknown> }>(
      (resolve) => {
        resolveFetch = resolve;
      }
    );
    global.fetch = vi.fn().mockReturnValue(pending);

    render(<AnimatedContactForm />);
    fillValidFields();

    await act(async () => {
      fireEvent.submit(screen.getByLabelText("Name").closest("form")!);
    });

    // Mid-flight: still submitting because the fetch promise has not resolved.
    expect(screen.getByText("Sending...")).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toBeDisabled();
    expect(screen.getByLabelText("Email")).toBeDisabled();
    expect(screen.getByLabelText("Message")).toBeDisabled();

    // Let the request finish so no act warning leaks past the test.
    await act(async () => {
      resolveFetch({ ok: true, json: () => Promise.resolve({ success: true }) });
      await pending;
    });
  });

  it("rejects a whitespace-only name without calling the API", () => {
    const fetchMock = vi.fn();
    global.fetch = fetchMock;

    render(<AnimatedContactForm />);
    changeInput(screen.getByLabelText("Name"), "   ");
    changeInput(screen.getByLabelText("Email"), "john@example.com");
    changeInput(
      screen.getByLabelText("Message"),
      "Hello, this is a test message!"
    );

    fireEvent.submit(screen.getByLabelText("Name").closest("form")!);

    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
