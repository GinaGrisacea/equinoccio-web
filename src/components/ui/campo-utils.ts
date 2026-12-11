export const claseInput = (error?: string) =>
  `h-12 w-full border bg-white px-3.5 text-base text-ink outline-none transition-colors focus:border-ink ${
    error ? 'border-2 border-red-600' : 'border-zinc-300'
  }`

export const describedBy = (id: string, error?: string, ayuda?: boolean) =>
  [ayuda ? `${id}-ayuda` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined
