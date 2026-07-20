type GalleryHeaderProps = {
  title: string;
};

export function GalleryHeader({ title }: GalleryHeaderProps) {
  return (
    <header className="flex h-12 items-center border-b border-border px-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>Gallery</span>
        <span>/</span>
        <span className="text-foreground capitalize transition-colors duration-200">
          {title}
        </span>
      </div>
    </header>
  );
}
