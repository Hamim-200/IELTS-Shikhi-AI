import { cn } from "@/lib/utils";

type Props = {
  name: string;
  image?: string | null;
  className?: string;
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0]?.slice(0, 2) ?? "?");
  return letters.toUpperCase();
}

// The user's photo, or their initials on a blue circle when there is no photo.
export function UserAvatar({ name, image, className }: Props) {
  if (image) {
    return (
      // Photos come from imgbb or Google, so a plain <img> keeps setup simple (no image domains to configure).
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        referrerPolicy="no-referrer"
        className={cn("size-9 shrink-0 rounded-full object-cover", className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-royal text-xs font-semibold text-white",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}