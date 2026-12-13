const links = [
  ["Portfolio", "https://drona-pareek.vercel.app/"],
  ["GitHub", "https://github.com/dronpareek7-art"],
];

export default function Footer() {
  return (
    <footer className="mt-12 bg-ink text-white">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 p-6 sm:flex-row sm:justify-between">
        <div>
          <p className="font-semibold">Drona Pareek</p>
          <p className="text-sm text-slate-300">Full Stack Developer, Web Developer at iShivax</p>
          <p className="text-sm text-slate-300">Jaipur, Rajasthan. React, Node.js, Express, MongoDB.</p>
        </div>
        <nav aria-label="Developer links" className="flex gap-4 text-sm sm:items-start">
          {links.map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="noreferrer" className="underline">{name}</a>
          ))}
        </nav>
      </div>
      <p className="border-t border-white/20 p-4 text-center text-xs text-slate-300">
        Backend Ledger is a demo project. No real money is moved.
      </p>
    </footer>
  );
}
