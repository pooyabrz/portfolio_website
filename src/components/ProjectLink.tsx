"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { features } from "@/lib/features";
import { useLiving } from "./Living";

export function ProjectLink({
  slug,
  children,
  label,
}: {
  slug: string;
  children: React.ReactNode;
  label?: string;
}) {
  const { motion } = useLiving();
  const router = useRouter(),
    href = "/work/" + slug;
  return (
    <Link
      href={href}
      className={label ? "project-visual-link" : undefined}
      aria-label={label}
      onNavigate={(event) => {
        if (motion !== "Full" || !features.sharedArtwork || !document.startViewTransition) return;
        event.preventDefault();
        document.startViewTransition(
          () =>
            new Promise<void>((resolve) => {
              const done = () => {
                window.clearTimeout(timer);
                window.removeEventListener("pb-route", done);
                resolve();
              };
              const timer = window.setTimeout(done, 450);
              window.addEventListener("pb-route", done);
              router.push(href);
            }),
        );
      }}
    >
      {children}
    </Link>
  );
}
