import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main">
      <section id="breadcrumbs" className="breadcrumbs">
        <div className="container">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>{' '}
            <li>Page not found</li>
          </ol>
          <h2>Page not found</h2>
        </div>
      </section>
      <section className="about">
        <div className="container text-center" style={{ padding: '60px 0' }}>
          <p>The page you are looking for does not exist or has moved.</p>
          <p>
            <Link href="/" className="btn btn-primary m-1">
              Back to Home
            </Link>{' '}
            <Link href="/support/contact/" className="btn btn-primary m-1">
              Contact Us
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
