/** Заголовок большого раздела: номер в скобках, крупное название, пояснение. */
export default function SectionHead({
  num,
  title,
  note,
}: {
  num: number;
  title: string;
  note?: string;
}) {
  return (
    <div className="mb-8">
      <div className="paren border-b border-line-strong pb-2 text-right">({String(num).padStart(2, "0")})</div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h2 className="section-title">{title}</h2>
        {note && <p className="max-w-[46ch] text-[15px] text-muted">{note}</p>}
      </div>
    </div>
  );
}
