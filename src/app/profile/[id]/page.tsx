"use client";


import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ProjectCard, ProjectCardData } from "@/components/project/ProjectCard";
import { formatDate } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";

type Profile = {
  id: string;
  name: string;
  username?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  createdAt: string;
  projects: {
    id: string;
    title: string;
    description: string;
    category: string;
    mediaUrls: string;
    createdAt: string;
    _count: { likes: number; comments: number };
  }[];
};

function ProfilePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/users/${id}`, { signal: controller.signal });
        if (response.status === 404) {
          setProfile(null);
          return;
        }
        if (!response.ok) throw new Error(`Profile request failed: ${response.status}`);
        const data = await response.json();
        if (!controller.signal.aborted) setProfile(data.user);
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error(err);
          setError("Profil yüklenemedi. Lütfen tekrar deneyin.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [id, retry]);

  if (loading) return <p className="text-foreground/60">Yükleniyor...</p>;
  if (error) return <div role="alert"><p>{error}</p><Button className="mt-4" onClick={() => setRetry((value) => value + 1)}>Tekrar Dene</Button></div>;
  if (!profile) return <p className="text-foreground/60">Kullanıcı bulunamadı.</p>;

  return (
    <div className="space-y-6">
      <CardBlock profile={profile} />
      <h2 className="font-serif text-xl text-foreground">Projeler</h2>
      {profile.projects.length === 0 ? (
        <p className="text-foreground/60">Henüz proje yok.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profile.projects.map((p) => (
            <ProjectCard
              key={p.id}
              project={{
                ...p,
                author: { id: profile.id, name: profile.name, avatarUrl: profile.avatarUrl },
                likedByMe: false,
              } satisfies ProjectCardData}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CardBlock({ profile }: { profile: Profile }) {
  return (
    <div className="border border-border bg-blush p-6 sm:p-8">
      <Avatar name={profile.name} src={profile.avatarUrl} />
      <h1 className="mt-4 font-serif text-3xl text-foreground">{profile.name}</h1>
      {profile.username && profile.username !== profile.name && <p className="mt-1 text-sm text-foreground/70">@{profile.username}</p>}
      {profile.bio && <p className="mt-2 text-foreground/70">{profile.bio}</p>}
      <p className="mt-2 text-sm text-foreground/70">{formatDate(profile.createdAt)} tarihinde katıldı</p>
    </div>
  );
}

export default function ProfilePageWrapper() {
  return (
    <Suspense fallback={<p className="text-foreground/60">Yükleniyor...</p>}>
      <ProfilePage />
    </Suspense>
  );
}
