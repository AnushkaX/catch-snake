"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { X, MapPin } from "lucide-react";

interface CitiesInputProps {
  cities: string[];
  onChange: (cities: string[]) => void;
  placeholder?: string;
}

export function CitiesInput({
  cities,
  onChange,
  placeholder = "Type a city and press Enter",
}: CitiesInputProps) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function addCity(raw: string) {
    const value = raw.trim();
    if (!value) return;
    if (cities.map((c) => c.toLowerCase()).includes(value.toLowerCase())) {
      setInput("");
      return;
    }
    onChange([...cities, value]);
    setInput("");
  }

  function removeCity(index: number) {
    onChange(cities.filter((_, i) => i !== index));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addCity(input);
    } else if (e.key === "Backspace" && input === "" && cities.length > 0) {
      removeCity(cities.length - 1);
    }
  }

  return (
    <div
      className="min-h-[46px] w-full px-2.5 py-2 rounded-lg flex flex-wrap gap-1.5 items-center cursor-text
        bg-white dark:bg-gray-800/60 border border-gray-300 dark:border-gray-700
        focus-within:ring-2 focus-within:ring-forest-500/40 focus-within:border-forest-500 dark:focus-within:border-forest-500
        transition-colors"
      onClick={() => inputRef.current?.focus()}
    >
      {cities.map((city, i) => (
        <span
          key={i}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium
            bg-forest-100 text-forest-800 dark:bg-forest-900/60 dark:text-forest-300
            border border-forest-200 dark:border-forest-800"
        >
          <MapPin size={10} className="shrink-0" />
          {city}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); removeCity(i); }}
            className="ml-0.5 hover:text-forest-600 dark:hover:text-forest-200 transition-colors"
            aria-label={`Remove ${city}`}
          >
            <X size={11} />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => addCity(input)}
        placeholder={cities.length === 0 ? placeholder : "Add another..."}
        className="flex-1 min-w-[120px] bg-transparent text-sm text-gray-900 dark:text-gray-100
          placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none"
      />
    </div>
  );
}
