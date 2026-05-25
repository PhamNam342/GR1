import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

interface StatusDropdownProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

type StatusOption = {
  value: string;
  label: string;
  className: string;
};

const STATUS_OPTIONS: StatusOption[] = [
  {
    value: "Upcoming",
    label: "Upcoming",
    className: "bg-yellow-50 text-yellow-700 border-yellow-200",
  },
  {
    value: "Doing",
    label: "In Progress",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    value: "Done",
    label: "Completed",
    className: "bg-green-50 text-green-700 border-green-200",
  },
  {
    value: "Cancel",
    label: "Cancelled",
    className: "bg-red-50 text-red-700 border-red-200",
  },
];

export function StatusDropdown({
  value,
  onChange,
  disabled = false,
}: StatusDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = STATUS_OPTIONS.find((s) => s.value === value);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!current) return null;

  return (
    <div ref={ref} className="relative inline-block w-[140px]">
      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full h-9 px-3 rounded-md border text-xs font-medium
        flex items-center justify-between transition
        ${current.className}
        ${disabled ? "opacity-50 cursor-not-allowed" : "hover:brightness-95"}`}
      >
        <span>{current.label}</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute mt-1 w-full rounded-md border bg-white shadow-md z-50 overflow-hidden">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={`w-full px-3 py-2 text-xs text-left font-medium
              transition hover:bg-gray-50`}
            >
              <span
                className={`inline-block px-2 py-1 rounded-md border ${opt.className}`}
              >
                {opt.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}