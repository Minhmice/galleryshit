type PreviewFrameProps = {
  id: string;
  title: string;
  className?: string;
};

export function PreviewFrame({ id, title, className }: PreviewFrameProps) {
  return (
    <iframe
      title={title}
      src={`/preview/${id}`}
      sandbox=""
      className={
        className ??
        "h-full min-h-[480px] w-full rounded-md border border-border bg-muted"
      }
    />
  );
}
