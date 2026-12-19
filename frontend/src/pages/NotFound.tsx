import { Link } from "react-router";

export default function NotFound() {
  return (
    <section className="panel mx-auto max-w-md text-center">
      <h1 className="page-title">Page not found</h1>
      <p className="mt-4 text-zinc-400">
        The page you're looking for doesn't exist or has moved.
      </p>
      <Link to="/" className="btn-primary mt-7">
        Back to home
      </Link>
    </section>
  );
}
