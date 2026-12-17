import { Fragment } from 'react';
import Link from 'next/link';
import { products, solutions } from '@/config/navigation';
import { site } from '@/config/site';

/**
 * The footer. The list icons use Boxicons classes ("bx bx-chevron-right") but the live site
 * never loads Boxicons, so they render as nothing; they are kept so the spacing stays the same.
 * In "Our Products" a space follows the icon and in "Our Solutions" it does not, as on the live site.
 */
export default function Footer() {
  const { phone, email, social, copyright, address } = site;
  return (
    <footer id="footer">
      <div className="footer-top">
        <div className="container mx-width">
          <div className="row mb-4 pb-4">
            <div className="footer-info w-25">
              <div className="mt-18">
                <Link href="/">
                  <span>
                    <img
                      src="/static/img/New_imgs/bg-logo.png"
                      className="logo-footer"
                      alt="AnexGate"
                      loading="lazy"
                    />
                  </span>
                </Link>
              </div>
              <br />
              <p>
                AnexGATE Network Security Solutions is one of India’s leading providers of Unified Threat
                Management (UTM), 4G LTE Routers, Secure VPN Connectivity, SSL and Multi-Homing Security
                solutions.
              </p>
              <br />
              <img
                src="/static/icons/INDIA_Footer.png"
                className="logo-footer1 w-30"
                alt="Made in India"
                loading="lazy"
              />
            </div>
            <div className="footer-links w-20">
              <h4>Our Products</h4>
              <ul className="mt-4">
                {products.map((p) => (
                  <li key={p.href}>
                    <i className="bx bx-chevron-right"></i> <Link href={p.href!}>{p.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-links w-30">
              <h4>Our Solutions</h4>
              <ul className="mt-4">
                {solutions.map((s) => (
                  <li key={s.href}>
                    <i className="bx bx-chevron-right"></i>
                    <Link href={s.href!}>{s.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-contact w-25">
              <h4>Contact Us</h4>
              <p>
                {address.lines.map((line) => (
                  <Fragment key={line}>
                    {line}
                    <br />
                  </Fragment>
                ))}
                <strong>Phone:</strong> {phone.sales.display} (Sales)
                <br />
                <strong>Phone:</strong> {phone.support.display} (Support)
                <br />
                <strong>Email:</strong> {email.sales}
                <br />
              </p>
              <div className="social-links mt-3">
                <a
                  href={social.twitter}
                  className="twitter"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AnexGate on X (Twitter)"
                >
                  <i className="icofont-twitter"></i>
                </a>{' '}
                <a
                  href={social.facebook}
                  className="facebook"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AnexGate on Facebook"
                >
                  <i className="icofont-facebook"></i>
                </a>{' '}
                <a
                  href={social.googleBusiness}
                  className="google-plus"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AnexGate on Google"
                >
                  <i className="icofont-google-plus"></i>
                </a>{' '}
                <a
                  href={social.linkedin}
                  className="linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AnexGate on LinkedIn"
                >
                  <i className="icofont-linkedin"></i>
                </a>{' '}
                <a
                  href={social.youtube}
                  className="youtube"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AnexGate on YouTube"
                >
                  <i className="icofont-youtube-play"></i>
                </a>
              </div>
            </div>
          </div>
          <div className="footer-logo-container text-center pt-4">
            <img src="/static/img/New_imgs/bg-logo.png" className="footer-logo" alt="" loading="lazy" />
          </div>
        </div>
      </div>
      <div className="copy text-center footer-copy">
        Copyright ©{' '}
        <a href={copyright.url} target="_blank" rel="noopener noreferrer">
          {copyright.owner}
        </a>{' '}
        {`${copyright.since}-${new Date().getFullYear()}`}
      </div>
    </footer>
  );
}
