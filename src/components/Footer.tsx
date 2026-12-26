import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Logo size={36} variant="full" />
        <small>
          © {new Date().getFullYear()} Pratikruti · For self-reflection and
          development; not medical or astrological advice.
          <br />
          Anonymous usage statistics only; no personal data stored.
        </small>
      </div>
    </footer>
  );
}
