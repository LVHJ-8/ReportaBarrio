"use client";

import { useState } from "react";

interface PasswordInputProps {
  id: string;
  label: string;
  placeholder?: string;
  autoComplete?: string;
  value?: string;
  onChange?: (val: string) => void;
  required?: boolean;
  minLength?: number;
}

export function PasswordInput({
  id,
  label,
  placeholder = "••••••••",
  autoComplete = "current-password",
  value,
  onChange,
  required,
  minLength,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <label htmlFor={id} className="flex flex-col gap-xs">
      <span className="font-label text-label-md text-on-surface">{label}</span>
      <div className="relative flex items-center">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          required={required}
          minLength={minLength}
          className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md pl-lg pr-2xl py-md font-body text-body-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
        />
        <button
          type="button"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          onClick={() => setVisible((prev) => !prev)}
          className="absolute right-md inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            {visible ? "visibility_off" : "visibility"}
          </span>
        </button>
      </div>
    </label>
  );
}
