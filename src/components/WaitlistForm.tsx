"use client";

import { useMobileWaitlistForm } from "@/hooks/useMobileWaitlistForm";
import { type CSSProperties, type FormEvent, useState } from "react";

type WaitlistFormProps = {
  className?: string;
  style?: CSSProperties;
};

export function WaitlistForm({ className = "", style }: WaitlistFormProps) {
  const formRef = useMobileWaitlistForm();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("loading");

    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });

      if (response.ok) {
        form.reset();
        setStatus("success");
        return;
      }

      setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        className={`flex h-[338px] flex-col items-center justify-center gap-3 rounded-[15px] bg-[#FAF7EF] px-[40px] py-[32px] text-center [box-shadow:#0000001F_0px_4px_16px] ${className}`}
        style={style}
      >
        <p className="font-['Inter',system-ui,sans-serif] text-[22px] font-bold tracking-[-0.03em] text-[#3D3D3D]">
          You&apos;re on the list!
        </p>
        <p className="font-['Inter',system-ui,sans-serif] text-[15px] text-[#727272]">
          We&apos;ll reach out when demo access opens.
        </p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      data-waitlist-form
      onSubmit={handleSubmit}
      className={`flex flex-col gap-[20px] ${className}`}
      style={style}
    >
      <label className="flex flex-col gap-[10px] font-['Inter',system-ui,sans-serif]">
        <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#3D3D3D]">
          Name
        </span>
        <input
          type="text"
          name="name"
          required
          autoComplete="name"
          enterKeyHint="next"
          placeholder="Your name"
          className="waitlist-field h-[52px] w-full rounded-xl border border-solid border-[#E0DCD4] bg-white px-[16px] text-[16px] text-[#171717] outline-none placeholder:text-[#9A9A9A] focus:border-[#9E6238] focus:ring-2 focus:ring-[#9E6238]/20"
        />
      </label>
      <label className="flex flex-col gap-[10px] font-['Inter',system-ui,sans-serif]">
        <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#3D3D3D]">
          Email
        </span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          inputMode="email"
          enterKeyHint="done"
          placeholder="you@email.org"
          className="waitlist-field h-[52px] w-full rounded-xl border border-solid border-[#E0DCD4] bg-white px-[16px] text-[16px] text-[#171717] outline-none placeholder:text-[#9A9A9A] focus:border-[#9E6238] focus:ring-2 focus:ring-[#9E6238]/20"
        />
      </label>
      {status === "error" && (
        <p className="font-['Inter',system-ui,sans-serif] text-sm text-red-700">
          Something went wrong. Please try again.
        </p>
      )}
      <button
        type="submit"
        disabled={status === "loading"}
        className="h-[52px] w-full rounded-xl bg-[#9E6238] font-['Inter',system-ui,sans-serif] text-[19px] font-bold tracking-[-0.05em] text-white transition-opacity hover:opacity-90 disabled:opacity-70"
      >
        {status === "loading" ? "joining…" : "join our waitlist"}
      </button>
    </form>
  );
}
