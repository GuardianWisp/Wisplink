import type { SiteMockData } from "@/lib/projects";

/** Рамка браузера или телефона со скриншотом. */
export function Shot({ src, domain, phone, alt = "" }: { src: string; domain?: string; phone?: boolean; alt?: string }) {
  return (
    <div className={`device ${phone ? "device-phone" : ""}`}>
      <div className="device-bar">
        <i /><i /><i />
        <span>{domain}</span>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- скриншот своей высоты внутри рамки */}
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    </div>
  );
}

/** Нарисованный макет сайта для проектов без скриншотов. */
export function SiteMock({ mock, domain, phone }: { mock: SiteMockData; domain?: string; phone?: boolean }) {
  return (
    <div className={`device device-mock ${phone ? "device-phone" : ""}`} aria-hidden="true">
      <div className="device-bar">
        <i /><i /><i />
        <span>{domain}</span>
      </div>
      <div className="mock">
        <div className="mock-nav">
          <b>{mock.brand}</b>
          {!phone && <span>{mock.nav}</span>}
        </div>
        <div className="mock-head">
          <h4>{mock.head}</h4>
          <p>{mock.sub}</p>
          <span>{mock.button}</span>
        </div>
        {mock.galleryTitle && (
          <>
            <small>{mock.galleryTitle}</small>
            <div className="mock-tiles"><i /><i /><i /></div>
          </>
        )}
        {mock.rows && mock.rows.length > 0 && (
          <>
            <small>{mock.listTitle}</small>
            {mock.rows.map((row) => (
              <div key={row.name} className="mock-row">
                <span>{row.name}</span>
                <span>{row.value}</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
