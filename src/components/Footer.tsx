import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-sandal border-t border-sage/20 py-8 mt-auto">
      <div className="max-w-4xl mx-auto px-4 text-center space-y-3">
        <div className="flex justify-center">
          <Logo size={32} variant="mark" />
        </div>
        <p className="text-sm text-earth/80 italic">
          Discover your natural character signature
        </p>
        <p className="text-xs text-earth/60">
          © {new Date().getFullYear()} Pratikruti
        </p>
        <p className="text-xs text-earth/50 max-w-2xl mx-auto">
          For self-reflection and development; not medical or astrological advice.
        </p>
      </div>
    </footer>
  );
}
