"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/Button";

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-indigo-600">
          ELCE
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/" className="text-sm text-gray-700 hover:text-indigo-600">
            Explore
          </Link>
          {user ? (
            <>
              <Link href="/projects/new">
                <Button size="sm">New Project</Button>
              </Link>
              <Link
                href={`/profile/${user.id}`}
                className="text-sm text-gray-700 hover:text-indigo-600"
              >
                {user.name}
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Sign up</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}