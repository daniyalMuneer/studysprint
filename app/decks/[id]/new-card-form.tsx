"use client";

import { useActionState } from "react";
import type { AddCardState } from "@/app/actions";

type Props = {
  action: (prev: AddCardState, formData: FormData) => Promise<AddCardState>;
};

const initialState: AddCardState = { typedFront: "", typedBack: "" };

export function NewCardForm({ action }: Props) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const failed = Boolean(state.errors || state.formError);
  // Remount the inputs with the returned values so a failed submit keeps them.
  const key = failed ? `err-${state.typedFront}-${state.typedBack}` : "ok";

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <h2 className="font-medium">Add card</h2>
      <Field
        key={`front-${key}`}
        name="front"
        label="Front"
        defaultValue={state.typedFront}
        error={state.errors?.front}
      />
      <Field
        key={`back-${key}`}
        name="back"
        label="Back"
        defaultValue={state.typedBack}
        error={state.errors?.back}
      />
      {state.formError && (
        <p role="alert" className="text-sm text-red-600">
          {state.formError}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Adding…" : "Add card"}
      </button>
    </form>
  );
}

type FieldProps = {
  name: string;
  label: string;
  defaultValue: string;
  error?: string;
};

function Field({ name, label, defaultValue, error }: FieldProps) {
  const id = `card-${name}`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="text"
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="rounded border border-zinc-300 px-3 py-2"
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
