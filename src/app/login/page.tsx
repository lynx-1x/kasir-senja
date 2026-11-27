import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/login-form";
import { Barcode, CheckIcon, LogoMark, StoreIcon } from "@/components/icons";

export const metadata = {
  title: "Masuk",
};

export const instant = false;

function ReceiptPreview() {
  return (
    <div className="relative max-w-sm rotate-[-2deg] rounded-2xl bg-[#fffdf7] p-5 text-ink shadow-[14px_14px_0_rgba(11,31,42,0.28)]">
      <div className="flex items-start justify-between gap-3 border-b border-dashed border-ink/20 pb-3">
        <div>
          <p className="font-display text-lg font-extrabold">KasirKu</p>
          <p className="text-[10px] text-ink-soft">
            Struk demo · Cabang Jakarta
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2 py-1 text-[10px] font-semibold text-mint-ink">
          <CheckIcon className="h-3 w-3" />
          Lunas
        </span>
      </div>

      <div className="space-y-2 py-3 font-mono text-[11px]">
        <div className="flex justify-between gap-3">
          <span>Indomie Goreng × 2</span>
          <span>Rp 7.000</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>Teh Botol Sosro × 2</span>
          <span>Rp 10.000</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>Chitato Sapi × 1</span>
          <span>Rp 12.000</span>
        </div>
      </div>

      <div className="border-t border-dashed border-ink/20 pt-3">
        <div className="flex items-center justify-between">
          <span className="font-display text-sm font-bold">Total</span>
          <span className="font-mono text-base font-semibold">Rp 32.190</span>
        </div>
        <p className="mt-1 text-right text-[10px] text-ink-soft">
          Termasuk pajak 11%
        </p>
      </div>

      <div className="mt-4 flex justify-center">
        <Barcode className="h-6 text-ink/70" />
      </div>
    </div>
  );
}

export default async function LoginPage() {
  const session = await getSession();

  if (session) {
    redirect("/kasir");
  }

  return (
    <main className="min-h-dvh bg-paper lg:grid lg:grid-cols-[1.08fr_0.92fr]">
      <section className="relative hidden overflow-hidden bg-cobalt px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-14">
        <div className="dot-grid absolute inset-0 opacity-70" aria-hidden="true" />

        <div className="relative flex items-center gap-3">
          <LogoMark className="h-10 w-10 bg-white text-cobalt" />
          <span className="font-display text-xl font-extrabold tracking-tight">
            KasirKu
          </span>
          <span className="ml-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-medium">
            Minimarket
          </span>
        </div>

        <div className="relative mt-10 max-w-xl">
          <h1 className="animate-rise font-display text-6xl font-extrabold leading-[0.94] tracking-tight xl:text-7xl">
            Belanja rapi,
            <br />
            kasir cepat.
          </h1>
          <p className="animate-rise mt-5 max-w-md text-base leading-relaxed text-white/75 [animation-delay:80ms]">
            Satu layar untuk cari produk, hitung total, dan cetak struk. Dibuat
            untuk shift yang sibuk.
          </p>
          <div
            className="animate-rise mt-9 max-w-sm [animation-delay:160ms]"
            aria-hidden="true"
          >
            <ReceiptPreview />
          </div>
        </div>

        <div className="relative mt-10 flex items-end justify-between gap-6">
          <p className="max-w-xs text-xs leading-relaxed text-white/60">
            Demo internal. Transaksi tersimpan di browser perangkat ini.
          </p>
          <Barcode className="h-7 text-white/45" />
        </div>
      </section>

      <section className="flex min-h-dvh flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <LogoMark />
            <span className="font-display text-xl font-extrabold tracking-tight">
              KasirKu
            </span>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink-soft">
              Minimarket
            </span>
          </div>

          <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Masuk ke kasir
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Gunakan akun kasir untuk membuka shift hari ini.
          </p>

          <LoginForm />

          <div className="mt-8 flex items-start gap-3 border-t border-line pt-5 text-xs leading-relaxed text-ink-soft">
            <StoreIcon className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
            <p>
              Data transaksi disimpan di browser ini. Untuk produksi, hubungkan
              ke database dan ganti kredensial demo.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
