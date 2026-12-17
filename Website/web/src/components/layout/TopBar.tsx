import { site } from '@/config/site';

/** The contact strip above the header, shown on large screens only. */
export default function TopBar() {
  const { email, phone, social } = site;
  return (
    <section id="topbar" className="d-none d-lg-block">
      <div className="container d-flex justify-content-between align-items-center">
        <div className="contact-info mr-auto">
          <i className="icofont-envelope"></i>
          <a href={`mailto:${email.info}`}>{email.info}</a> <i className="icofont-phone"></i>{' '}
          <a href={`tel:${phone.sales.tel}`}> {phone.sales.display}</a> (Sales){' '}
          <i className="icofont-support"></i> <a href={`tel:${phone.support.tel}`}>{phone.support.display}</a>{' '}
          (Support)
        </div>
        <div className="social-links">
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
            href={social.maps}
            className="google"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="AnexGate on Google Maps"
          >
            <i className="icofont-location-pin"></i>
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
    </section>
  );
}
