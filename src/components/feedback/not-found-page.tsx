import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="app-container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">404</p>
      <h1 className="font-display mt-2 text-3xl font-bold text-[#2e5a38] sm:text-4xl">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[#5f6b63]">
        The page you are looking for does not exist or may have moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-xl bg-[#2e5a38] px-5 text-sm font-semibold text-white hover:bg-[#23472b]"
        >
          Go Home
        </Link>
        <Link
          to="/products"
          className="inline-flex h-11 items-center rounded-xl border border-[#cbbba5] bg-white px-5 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
        >
          Browse Products
        </Link>
      </div>
    </section>
  );
}
