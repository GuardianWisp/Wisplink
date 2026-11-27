export default function SectionHead({
  title,
  note,
  as: Heading = "h2",
}: {
  title: string;
  note?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-line-strong pb-3.5">
      <Heading className="heading">{title}</Heading>
      {note && <p className="max-w-[46ch] text-[13px] text-muted">{note}</p>}
    </div>
  );
}
