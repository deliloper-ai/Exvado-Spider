"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"

export interface FlatCategory {
  id: string
  name: string
  depth: number
}

interface Props {
  categories: FlatCategory[]
  value: string
  onChange: (id: string) => void
  placeholder?: string
  allowClear?: boolean
  className?: string
  disabled?: boolean
}

export function CategoryCombobox({
  categories,
  value,
  onChange,
  placeholder = "Kategori seçin",
  allowClear = false,
  className,
  disabled,
}: Props) {
  const [open, setOpen] = React.useState(false)
  const selected = categories.find((c) => c.id === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn("w-full justify-between font-normal", className)}
        >
          <span className="truncate text-left">
            {selected ? `${"— ".repeat(selected.depth)}${selected.name}` : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder="Kategori ara..." />
          <CommandList className="max-h-72">
            <CommandEmpty>Kategori bulunamadı.</CommandEmpty>
            <CommandGroup>
              {allowClear && (
                <CommandItem
                  value=""
                  onSelect={() => {
                    onChange("")
                    setOpen(false)
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === "" ? "opacity-100" : "opacity-0")} />
                  Kategori Yok
                </CommandItem>
              )}
              {categories.map((c) => (
                <CommandItem
                  key={c.id}
                  value={`${c.name} ${c.id}`}
                  onSelect={() => {
                    onChange(c.id)
                    setOpen(false)
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === c.id ? "opacity-100" : "opacity-0")} />
                  <span>{"— ".repeat(c.depth)}{c.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
