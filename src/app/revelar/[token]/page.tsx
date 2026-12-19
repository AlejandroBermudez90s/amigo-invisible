import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { decryptRevealToken } from "@/lib/crypto";
import { RevealEnvelope } from "@/components/RevealEnvelope";

export const dynamic = "force-dynamic";

export default async function RevealPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const payload = decryptRevealToken(token);

  if (!payload) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#e6ddd0] p-8 text-center shadow-lg">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
            <ShieldAlert className="w-7 h-7 text-red-700" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-stone-900 mb-2">
            Enlace no válido
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed mb-6">
            Este sobre secreto está dañado, incompleto o pertenece a otra
            configuración. Comprueba que has copiado el enlace completo del
            correo.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-[#133c2e] text-white text-sm font-semibold px-6 py-3 hover:bg-[#1b523f] transition-colors"
          >
            Volver al inicio
          </Link>
        </div>
      </main>
    );
  }

  return <RevealEnvelope payload={payload} />;
}
