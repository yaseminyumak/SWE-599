"use client";


import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ProjectCard, ProjectCardData } from "@/components/project/ProjectCard";
import { formatDate } from "@/lib/utils";

type Profile = {
  id: string;
  name: string;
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

  useEffect(() => {
    fetch(`/api/users/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setProfile(data.user ?? null);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <p className="text-gray-500">Loading...</p>;
  if (!profile) return <p className="text-gray-500">User not found.</p>;

  return (
    <div className="space-y-6">
      <CardBlock profile={profile} />
      <h2 className="text-xl font-semibold">Projects</h2>
      {profile.projects.length === 0 ? (
        <p className="text-gray-500">No projects yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profile.projects.map((p) => (
            <ProjectCard
              key={p.id}
              project={
                {
                  ...p,
                  author: { id: profile.id, name: profile.name, avatarUrl: profile.avatarUrl },
                  likedByMe: false,
                } as ProjectCardData
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CardBlock({ profile }: { profile: Profile }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <h1 className="text-2xl font-bold">{profile.name}</h1>
      {profile.bio && <p className="mt-2 text-gray-600">{profile.bio}</p>}
      <p className="mt-2 text-sm text-gray-400">Joined {formatDate(profile.createdAt)}</p>
    </div>
  );
}

export default function ProfilePageWrapper() {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading...</p>}>
      <ProfilePage />
    </Suspense>
  );
}
