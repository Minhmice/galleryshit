export default function GalleryHomePage() {
  return (
    <main className="main-enter flex-1 p-6">
      <h1 className="text-2xl font-medium tracking-tight text-balance">
        Featured
      </h1>
      <p className="mt-2 max-w-prose text-sm text-pretty text-muted-foreground">
        Browse the full component taxonomy in the sidebar. Select any category
        to open an isolated stub preview. Press{" "}
        <kbd className="rounded border border-border px-1.5 py-0.5 text-[11px]">
          /
        </kbd>{" "}
        to focus search.
      </p>
    </main>
  );
}
