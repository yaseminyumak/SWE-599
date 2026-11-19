"use client";


import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ProjectCard, ProjectCardData } from "@/components/project/ProjectCard";
import { formatDate, getCategoryLabel } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { getUiError } from "@/lib/ui-errors";

type Profile = {
  id: string;
  name: string;
  username?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  createdAt: string;
  interests: { category: string }[];
  _count: { followers: number; following: number };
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
  const { user } = useAuth();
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
      <CardBlock
        key={profile.id}
        profile={profile}
        isOwner={user?.id === profile.id}
        onBioChange={(bio) => setProfile((current) => current && { ...current, bio })}
      />
      <h2 className="font-serif text-xl text-foreground">Yayınlanan Projeler</h2>
      {profile.projects.length === 0 ? (
        <p className="text-foreground/60">Henüz yayınlanmış proje yok.</p>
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

function CardBlock({
  profile,
  isOwner,
  onBioChange,
}: {
  profile: Profile;
  isOwner: boolean;
  onBioChange: (bio: string | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveBio = async (bio: string | null) => {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/users/${profile.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bio }),
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        const apiError = data && typeof data === "object" && "error" in data ? data.error : null;
        setError(getUiError(apiError, "Hakkımda bilgisi kaydedilemedi. Lütfen tekrar dene."));
        return;
      }
      if (!data || typeof data !== "object" || !("user" in data) ||
          !data.user || typeof data.user !== "object" || !("bio" in data.user) ||
          (typeof data.user.bio !== "string" && data.user.bio !== null)) {
        throw new Error("Invalid profile update response");
      }
      onBioChange(data.user.bio);
      setDraft(data.user.bio ?? "");
      setEditing(false);
    } catch (err) {
      console.error("Unable to save profile bio", err);
      setError("Hakkımda bilgisi kaydedilemedi. Bağlantını kontrol edip tekrar dene.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border border-border bg-blush p-6 sm:p-8">
      <div className="flex items-center gap-4">
        <Avatar name={profile.name} src={profile.avatarUrl} className="h-16 w-16 bg-surface text-xl" />
        <div>
          <h1 className="font-serif text-3xl text-foreground">{profile.name}</h1>
          {profile.username && <p className="mt-1 text-sm text-foreground/70">@{profile.username}</p>}
          <p className="mt-2 text-sm text-foreground/70">{formatDate(profile.createdAt)} tarihinde katıldı</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground/80">
        <span><strong>{profile._count.followers}</strong> takipçi</span>
        <span><strong>{profile._count.following}</strong> takip edilen</span>
      </div>
      <section className="mt-6 border-t border-border pt-5" aria-labelledby="profile-interests-heading">
        <h2 id="profile-interests-heading" className="font-serif text-xl text-foreground">İlgi Alanları</h2>
        {profile.interests.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {profile.interests.map(({ category }) => (
              <li key={category} className="border border-border bg-surface px-3 py-1 text-sm text-foreground/80">
                {getCategoryLabel(category)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-foreground/80">Henüz ilgi alanı eklenmemiş.</p>
        )}
      </section>
      <section className="mt-6 border-t border-border pt-5" aria-labelledby="profile-bio-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="profile-bio-heading" className="font-serif text-xl text-foreground">Hakkımda</h2>
          {isOwner && !editing && (
            <div className="flex gap-2">
              <Button type="button" variant="secondary" size="sm" className="h-9 w-9 rounded-full p-0" aria-label={profile.bio ? "Hakkımda bilgisini düzenle" : "Hakkımda bilgisi ekle"} title={profile.bio ? "Düzenle" : "Ekle"} disabled={saving} onClick={() => {
                setDraft(profile.bio ?? "");
                setError(null);
                setEditing(true);
              }}><Pencil size={16} aria-hidden="true" /></Button>
              {profile.bio && <Button type="button" variant="secondary" size="sm" className="h-9 w-9 rounded-full p-0" aria-label="Hakkımda bilgisini sil" title="Sil" disabled={saving} onClick={() => saveBio(null)}><Trash2 size={16} aria-hidden="true" /></Button>}
            </div>
          )}
        </div>
        {editing && isOwner ? (
          <form className="mt-3 space-y-3" onSubmit={(event) => {
            event.preventDefault();
            void saveBio(draft);
          }}>
            <label htmlFor="profile-bio" className="sr-only">Hakkımda</label>
            <Textarea id="profile-bio" rows={4} value={draft} disabled={saving} onChange={(event) => setDraft(event.target.value)} placeholder="Kendinden ve üretmeyi sevdiklerinden bahset." />
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={saving}>{saving ? "Kaydediliyor..." : "Kaydet"}</Button>
              <Button type="button" variant="ghost" size="sm" disabled={saving} onClick={() => {
                setError(null);
                setEditing(false);
              }}>İptal</Button>
            </div>
          </form>
        ) : (
          <p className="mt-3 whitespace-pre-wrap break-words text-sm text-foreground/80">
            {profile.bio || (isOwner ? "Kendini tanıtmak için bir şeyler yazabilirsin." : "Henüz bir bilgi eklenmemiş.")}
          </p>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      </section>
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
