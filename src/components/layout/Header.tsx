"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";

export function Header() {
  const { user, logout, loading } = useAuth();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLogoutError(null);
    setLoggingOut(true);
    try {
      setLogoutError(await logout());
    } catch (error) {
      console.error("Logout failed", error);
      setLogoutError("Çıkış yapılamadı. Bağlantınızı kontrol edip tekrar deneyin.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-8">
        <Link href="/" aria-label="elce ana sayfa" className="font-serif text-4xl leading-none tracking-tight text-foreground">
          elce<span className="text-primary">.</span>
        </Link>
        <nav aria-label="Ana menü" className="order-3 flex w-full items-center gap-6 overflow-x-auto pb-1 text-sm font-medium sm:order-none sm:w-auto sm:pb-0">
          <Link className="whitespace-nowrap hover:text-primary-hover" href="/#kesfet">Keşfet</Link>
          <Link className="whitespace-nowrap hover:text-primary-hover" href="/#projeler">Projeler</Link>
          <Link className="whitespace-nowrap hover:text-primary-hover" href="/#kategoriler">Kategoriler</Link>
          <Link className="whitespace-nowrap hover:text-primary-hover" href="/#topluluk">Topluluk</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/#proje-ara" aria-label="Proje ara" className="hidden p-2 hover:text-primary-hover sm:block">
            <Search size={19} aria-hidden="true" />
          </Link>
          {!loading && (user ? (
            <>
              <Link href="/projects/new" className="hidden text-sm font-medium hover:text-primary-hover md:block">Proje Paylaş</Link>
              <Link href={`/profile/${user.id}`} aria-label="Profilim">
                <Avatar name={user.name} src={user.avatarUrl} />
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} disabled={loggingOut}>
                {loggingOut ? "Çıkış yapılıyor..." : "Çıkış Yap"}
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium hover:text-primary-hover">Giriş Yap</Link>
              <Link href="/register" className="bg-foreground px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-[#56343a]">Kayıt Ol</Link>
            </>
          ))}
        </div>
        {logoutError && (
          <p role="alert" className="mx-auto max-w-7xl px-5 pb-3 text-sm text-red-700 sm:px-8">
            {logoutError}
          </p>
        )}
      </div>
    </header>
  );
}
