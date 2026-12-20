"use client";


import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { LoaderCircle, Pencil, Trash2, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ProjectCard, ProjectCardData } from "@/components/project/ProjectCard";
import { formatDate, getCategoryLabel } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { getUiError } from "@/lib/ui-errors";
import { IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from "@/lib/uploads";
import { ImageUploadError, uploadImage } from "@/lib/upload-image";

type Profile = {
  id: string;
  name: string;
  username?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  createdAt: string;
  interests: { category: string }[];
  _count: { followers: number; following: number };
  isFollowing: boolean;
  projects: {
    id: string;
    title: string;
    description: string;
    category: string;
    difficulty?: string | null;
    mediaUrls: string;
    createdAt: string;
    _count: { likes: number; comments: number };
    likedByMe?: boolean;
    savedByMe?: boolean;
  }[];
  savedProjects?: ProjectCardData[];
  drafts?: {
    id: string;
    title: string;
    description: string;
    category: string;
    difficulty?: string | null;
    mediaUrls: string;
    status: string;
    createdAt: string;
    updatedAt: string;
  }[];
};

function ProfilePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { user, loading: authLoading, updateAvatar } = useAuth();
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
  }, [id, retry, user?.id]);

  if (loading) return <p className="text-foreground/60">Yükleniyor...</p>;
  if (error) return <div role="alert"><p>{error}</p><Button className="mt-4" onClick={() => setRetry((value) => value + 1)}>Tekrar Dene</Button></div>;
  if (!profile) return <p className="text-foreground/60">Kullanıcı bulunamadı.</p>;

  const isOwner = user?.id === profile.id;

  const handleSaveChange = (projectId: string, saved: boolean) => {
    setProfile((current) => {
      if (!current) return current;
      const nextProjects = current.projects.map((p) =>
        p.id === projectId ? { ...p, savedByMe: saved } : p
      );
      if (!current.savedProjects) {
        return { ...current, projects: nextProjects };
      }
      let nextSavedProjects = current.savedProjects;
      if (!saved) {
        nextSavedProjects = current.savedProjects.filter((p) => p.id !== projectId);
      } else if (!current.savedProjects.some((p) => p.id === projectId)) {
        const matched = nextProjects.find((p) => p.id === projectId);
        if (matched) {
          nextSavedProjects = [
            {
              ...matched,
              author: { id: current.id, name: current.name, avatarUrl: current.avatarUrl },
              likedByMe: matched.likedByMe ?? false,
              savedByMe: true,
            },
            ...current.savedProjects,
          ];
        }
      }
      return {
        ...current,
        projects: nextProjects,
        savedProjects: nextSavedProjects,
      };
    });
  };

  return (
    <div className="space-y-6">
      <CardBlock
        key={profile.id}
        profile={profile}
        isOwner={isOwner}
        isAuthenticated={!!user}
        authLoading={authLoading}
        onBioChange={(bio) => setProfile((current) => current && { ...current, bio })}
        onAvatarChange={(avatarUrl) => {
          setProfile((current) => current?.id === profile.id ? { ...current, avatarUrl } : current);
          updateAvatar(profile.id, avatarUrl);
        }}
        onFollowChange={(isFollowing, followerCount) => setProfile((current) =>
          current?.id === profile.id
            ? { ...current, isFollowing, _count: { ...current._count, followers: followerCount } }
            : current
        )}
      />
      <section aria-labelledby="profile-projects-heading" className="space-y-4">
        <h2 id="profile-projects-heading" className="font-serif text-xl text-foreground">Yayınlanan Projeler</h2>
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
                  likedByMe: p.likedByMe ?? false,
                  savedByMe: p.savedByMe ?? false,
                } satisfies ProjectCardData}
                onSaveChange={handleSaveChange}
              />
            ))}
          </div>
        )}
      </section>
      {isOwner && (
        <section aria-labelledby="profile-drafts-heading" className="space-y-4 border-t border-border pt-6">
          <h2 id="profile-drafts-heading" className="font-serif text-xl text-foreground">Taslaklar</h2>
          {!profile.drafts?.length ? (
            <div className="border border-dashed border-border bg-blush/40 p-6 text-sm text-foreground/75">
              <p>Henüz taslak projeniz yok.</p>
              <Link href="/projects/new" className="mt-2 inline-block font-semibold text-foreground underline hover:text-primary-hover">
                Yeni proje oluştur
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {profile.drafts.map((draft) => (
                <article key={draft.id} className="flex flex-col justify-between space-y-3 border border-border bg-surface p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-foreground/70">
                      <span>{getCategoryLabel(draft.category)}</span>
                      <Badge className="bg-blush text-foreground">Taslak</Badge>
                    </div>
                    <Link href={`/projects/${draft.id}`} className="block hover:text-primary-hover">
                      <h3 className="font-serif text-xl leading-tight text-foreground">{draft.title}</h3>
                    </Link>
                    <p className="line-clamp-2 text-sm text-foreground/75">{draft.description}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                    <span className="text-foreground/60">{formatDate(draft.updatedAt)}</span>
                    <div className="flex gap-2">
                      <Link href={`/projects/${draft.id}/edit`}>
                        <Button variant="secondary" size="sm">Düzenle</Button>
                      </Link>
                      <Link href={`/projects/${draft.id}`}>
                        <Button variant="ghost" size="sm">Görüntüle</Button>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
      {isOwner && (
        <section aria-labelledby="profile-saved-heading" className="space-y-4 border-t border-border pt-6">
          <h2 id="profile-saved-heading" className="font-serif text-xl text-foreground">Kaydedilenler</h2>
          {!profile.savedProjects?.length ? (
            <div className="border border-dashed border-border bg-blush/40 p-6 text-sm text-foreground/75">
              <p>Henüz kaydedilmiş proje yok.</p>
              <Link href="/#projeler" className="mt-2 inline-block font-semibold text-foreground underline hover:text-primary-hover">
                Projeleri keşfet
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {profile.savedProjects.map((savedProject) => (
                <ProjectCard
                  key={savedProject.id}
                  project={savedProject}
                  onSaveChange={handleSaveChange}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function CardBlock({
  profile,
  isOwner,
  isAuthenticated,
  authLoading,
  onBioChange,
  onAvatarChange,
  onFollowChange,
}: {
  profile: Profile;
  isOwner: boolean;
  isAuthenticated: boolean;
  authLoading: boolean;
  onBioChange: (bio: string | null) => void;
  onAvatarChange: (avatarUrl: string) => void;
  onFollowChange: (isFollowing: boolean, followerCount: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avatarSaving, setAvatarSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [avatarSaved, setAvatarSaved] = useState(false);
  const [followSaving, setFollowSaving] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  const saveAvatar = async (file: File) => {
    setActionError(null);
    setAvatarSaved(false);
    if (!IMAGE_MIME_TYPES.some((type) => type === file.type)) {
      setActionError("Bu dosya türü desteklenmiyor.");
      return;
    }
    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      setActionError("Görsel en fazla 10 MB olmalı ve boş olmamalı.");
      return;
    }
    setAvatarSaving(true);
    try {
      const avatarUrl = await uploadImage(file);
      const response = await fetch(`/api/users/${profile.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl }),
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        const apiError = data && typeof data === "object" && "error" in data ? data.error : null;
        setActionError(getUiError(apiError, "Profil görseli kaydedilemedi. Lütfen tekrar dene."));
        return;
      }
      if (!data || typeof data !== "object" || !("user" in data) ||
          !data.user || typeof data.user !== "object" || !("avatarUrl" in data.user) ||
          data.user.avatarUrl !== avatarUrl) {
        throw new Error("Invalid avatar update response");
      }
      onAvatarChange(avatarUrl);
      setAvatarSaved(true);
    } catch (err) {
      console.error("Unable to update profile image", err);
      setActionError(err instanceof ImageUploadError
        ? err.message
        : "Profil görseli kaydedilemedi. Lütfen tekrar dene.");
    } finally {
      setAvatarSaving(false);
    }
  };

  const changeFollow = async () => {
    if (!isAuthenticated) {
      setShowAuthPrompt(true);
      return;
    }
    setActionError(null);
    setFollowSaving(true);
    try {
      const response = await fetch(`/api/users/${profile.id}/follow`, {
        method: profile.isFollowing ? "DELETE" : "PUT",
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        const apiError = data && typeof data === "object" && "error" in data ? data.error : null;
        setActionError(getUiError(apiError, "Takip durumu güncellenemedi. Lütfen tekrar dene."));
        return;
      }
      if (!data || typeof data !== "object" || !("isFollowing" in data) ||
          typeof data.isFollowing !== "boolean" || !("followerCount" in data) ||
          typeof data.followerCount !== "number" || !Number.isInteger(data.followerCount) ||
          data.followerCount < 0) {
        throw new Error("Invalid follow response");
      }
      onFollowChange(data.isFollowing, data.followerCount);
    } catch (err) {
      console.error("Unable to update follow", err);
      setActionError("Takip durumu güncellenemedi. Lütfen tekrar dene.");
    } finally {
      setFollowSaving(false);
    }
  };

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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <Avatar name={profile.name} src={profile.avatarUrl} className="h-16 w-16 bg-surface text-xl" />
            {isOwner && (
              <>
                <input
                  id="profile-avatar"
                  type="file"
                  aria-label={profile.avatarUrl ? "Profil görselini değiştir" : "Profil görseli ekle"}
                  accept={IMAGE_MIME_TYPES.join(",")}
                  disabled={avatarSaving}
                  className="peer sr-only"
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void saveAvatar(file);
                  }}
                />
                <label htmlFor="profile-avatar" title={profile.avatarUrl ? "Profil görselini değiştir" : "Profil görseli ekle"} className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-sm transition-colors hover:bg-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:pointer-events-none peer-disabled:opacity-70">
                  {avatarSaving ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" /> : <Pencil size={15} aria-hidden="true" />}
                </label>
              </>
            )}
          </div>
          <div>
            <h1 className="font-serif text-3xl text-foreground">{profile.name}</h1>
            {profile.username && <p className="mt-1 text-sm text-foreground/70">@{profile.username}</p>}
            <p className="mt-2 text-sm text-foreground/70">{formatDate(profile.createdAt)} tarihinde katıldı</p>
          </div>
        </div>
        {!isOwner && (
          <Button type="button" variant={profile.isFollowing ? "secondary" : "primary"} disabled={authLoading || followSaving} onClick={() => void changeFollow()}>
            {followSaving ? "Güncelleniyor..." : profile.isFollowing ? "Takibi Bırak" : "Takip Et"}
          </Button>
        )}
      </div>
      {showAuthPrompt && !isAuthenticated && (
        <div className="mt-4 flex flex-wrap items-center gap-3 border border-border bg-surface p-4 text-sm" role="status">
          <span>Takip etmek için giriş yap veya kayıt ol.</span>
          <Link href="/login" className="font-medium text-foreground underline">Giriş Yap</Link>
          <Link href="/register" className="font-medium text-foreground underline">Kayıt Ol</Link>
          <button type="button" onClick={() => setShowAuthPrompt(false)} aria-label="Bildirimi kapat" className="ml-auto">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      {actionError && (
        <div className="fixed right-4 top-4 z-50 flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-md border border-red-200 bg-surface px-4 py-3 text-sm text-red-700 shadow-lg">
          <p role="alert">{actionError}</p>
          <button type="button" onClick={() => setActionError(null)} aria-label="Bildirimi kapat" className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      {isOwner && <p role="status" className="sr-only">{avatarSaving ? "Profil görseli yükleniyor." : avatarSaved ? "Profil görseli güncellendi." : ""}</p>}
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
