export function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900">{title}</h1>
      <p className="text-sm text-zinc-500">{description}</p>
    </header>
  );
}
