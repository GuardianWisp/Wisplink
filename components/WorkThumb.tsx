import type { Project } from "@/lib/projects";

/** Картинка кейса для карточки и превью строки. */
export default function WorkThumb({ project, soonLabel }: { project: Project; soonLabel: string }) {
  const fit = project.thumbFit ?? "cover";
  return (
    <span className="thumb" style={project.coverColor ? { background: project.coverColor } : undefined}>
      {project.cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- разные способы вписывания
        <img src={project.cover} alt="" loading="lazy" decoding="async" className={`thumb-${fit}`} />
      ) : (
        <span className="thumb-empty">{project.mock?.brand ?? soonLabel}</span>
      )}
    </span>
  );
}
