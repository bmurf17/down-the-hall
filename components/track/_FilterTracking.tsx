import {
  Listbox,
  ListboxButton,
  Transition,
  ListboxOptions,
  ListboxOption,
} from "@headlessui/react";
import { Dispatch, Fragment, SetStateAction } from "react";
import { CheckIcon } from "../icons/CheckIcon";
import { ChevronDownIcon } from "../icons/ChevronDownIcon";

interface Props {
  options: {
    name: string;
  }[];
  selected: {
    name: string;
  };
  setSelected: (option: { name: string }) => void;
}

export default function FilterTrack({ options, selected, setSelected }: Props) {
  return (
    <Listbox value={selected} onChange={setSelected}>
      <div className="relative z-10">
        <ListboxButton className="relative flex min-h-11 w-full cursor-default items-center justify-between gap-2 rounded-sm border border-foreground/25 bg-card py-2 pl-3 pr-2 text-left font-mono text-[10px] uppercase tracking-[0.12em] text-foreground shadow-hard-sm transition-[transform,box-shadow] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">
          <span className="block truncate">{selected.name}</span>
          <span className="pointer-events-none flex shrink-0 items-center text-foreground/70">
            <ChevronDownIcon />
          </span>
        </ListboxButton>
        <Transition
          as={Fragment}
          leave="transition ease-in duration-100"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <ListboxOptions className="absolute z-50 mt-1 max-h-60 w-full min-w-32 overflow-auto rounded-sm border border-foreground/20 bg-popover py-1 text-popover-foreground shadow-hard-sm focus:outline-none">
            {options.map((option, optionIdx) => (
              <ListboxOption
                key={optionIdx}
                className={({ active }) =>
                  `relative flex min-h-11 cursor-default select-none items-center py-2 pl-9 pr-4 font-mono text-[10px] uppercase tracking-[0.12em] ${
                    active ? "bg-muted text-foreground" : "text-foreground"
                  }`
                }
                value={option}
              >
                {({ selected }) => (
                  <>
                    <span
                      className={`block truncate ${
                        selected ? "font-bold" : "font-normal"
                      }`}
                    >
                      {option.name}
                    </span>
                    {selected ? (
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-foreground">
                        <CheckIcon />
                      </span>
                    ) : null}
                  </>
                )}
              </ListboxOption>
            ))}
          </ListboxOptions>
        </Transition>
      </div>
    </Listbox>
  );
}
