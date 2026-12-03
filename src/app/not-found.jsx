import Link from "next/link";

export const metadata = {
  title: "Página no encontrada | Racoode",
  description: "La página que buscas no existe o fue movida.",
};

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-[#010736] px-6 text-center text-[#FFFAEA]">
      <p className="text-7xl font-bold text-[#9747FF]">404</p>
      <h1 className="text-2xl font-semibold">Página no encontrada</h1>
      <p className="max-w-md text-[#9FA1FF]">
        La página que buscas no existe o fue movida.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-full bg-[#9747FF] px-6 py-3 text-sm font-semibold tracking-wide text-[#FFFAEA] transition-all duration-200 hover:bg-[#a966ff] active:scale-95"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
