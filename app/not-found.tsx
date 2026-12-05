export default function NotFound() {
  return (
    <main className="nf">
      <span>(404)</span>
      <h1>Такой страницы не существует.</h1>
      <p>Возможно, она переехала. Вернитесь на главную или посмотрите работы. Огонёк (wisp) тоже искал, не нашёл.</p>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- это обычная HTML-страница, а не React */}
      <a href="/">На главную →</a>
    </main>
  );
}
