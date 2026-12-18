interface PagePlaceholderProps {
  title: string
  description: string
}

/**
 * Minimal Server Component placeholder displaying only a page title and short description.
 */
export function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <section className="space-y-2">
      <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
        {title}
      </h1>
      <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
        {description}
      </p>
    </section>
  )
}
