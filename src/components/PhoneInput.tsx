"use client";
import { useState } from "react";
import { formatPhone } from "@/lib/format";

type ControlledProps = { value: string; onChange: (v: string) => void; name?: string; required?: boolean };
type UncontrolledProps = { name: string; defaultValue?: string; required?: boolean; value?: never; onChange?: never };

export default function PhoneInput(props: ControlledProps | UncontrolledProps) {
  const isControlled = props.value !== undefined;
  const [internal, setInternal] = useState(
    !isControlled && (props as UncontrolledProps).defaultValue
      ? formatPhone((props as UncontrolledProps).defaultValue!)
      : ""
  );

  if (isControlled) {
    const { value, onChange, name, required } = props as ControlledProps;
    return (
      <input
        type="tel"
        name={name}
        className="input"
        value={formatPhone(value)}
        onChange={(e) => onChange(formatPhone(e.target.value))}
        placeholder="(11) 99999-9999"
        required={required}
      />
    );
  }

  const { name, required } = props as UncontrolledProps;
  return (
    <input
      type="tel"
      name={name}
      className="input"
      value={internal}
      onChange={(e) => setInternal(formatPhone(e.target.value))}
      placeholder="(11) 99999-9999"
      required={required}
    />
  );
}
