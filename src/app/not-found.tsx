import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-display text-6xl font-semibold text-forest">404</p>
      <h1 className="mt-3 font-display text-2xl font-semibold text-forest">We could not find that page</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">
        The link may be broken, or the shop may have closed. Everything else is still delivering.
      </p>
      <Link href="/" className="mt-6 rounded-xl bg-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-600">
        Back to SOO
      </Link>
    </div>
  );
}
