export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 px-5 text-center">
      <h1 className="break-keep text-2xl font-semibold text-white">선물을 찾을 수 없어요</h1>
      <p className="break-keep text-base text-purple-200">
        주소가 맞는지 확인하거나 QR 코드를 다시 찍어 주세요.
      </p>
      <p className="mt-6 text-sm text-white/50">SY Music Gift</p>
    </main>
  );
}
