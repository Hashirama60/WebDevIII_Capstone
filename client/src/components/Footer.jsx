export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row">
        <p>UniMerch — Fullstack MERN Capstone Project (Verified Reviews &amp; Wishlist Edition)</p>
        <p>Promo codes: <span className="font-mono font-semibold text-indigo-600">STUDENT10</span> (10% off) · <span className="font-mono font-semibold text-indigo-600">CAMPUS20</span> (20% off ₹1,500+)</p>
      </div>
    </footer>
  );
}
