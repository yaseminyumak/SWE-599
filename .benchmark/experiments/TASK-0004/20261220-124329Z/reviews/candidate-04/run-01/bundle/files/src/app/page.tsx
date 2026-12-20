"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Search } from "lucide-react";
import { ProjectCard, ProjectCardData } from "@/components/project/ProjectCard";
import { CATEGORIES, getCategoryValue } from "@/lib/utils";
import { DIFFICULTY_OPTIONS, filterByDifficulty } from "@/lib/difficulty";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/AuthProvider";

const inspiration = [
  { title: "Kil ile tanış", description: "Toprağa ellerinle şekil ver.", image: "/images/ceramic-bowl.jpg", alt: "El yapımı seramik kâse" },
  { title: "İlmek ilmek üret", description: "İpliklerle kendi ritmini bul.", image: "/images/knitting.jpg", alt: "Şişlerle örülen bir örgü" },
];

export default function HomePage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectCardData[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        const response = await fetch(`/api/projects?${params.toString()}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Project request failed: ${response.status}`);
        const data = await response.json();
        if (!controller.signal.aborted) {
          setProjects(data.projects);
          setLoadedFor(user?.id ?? null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error(err);
          setError("Projeler yüklenemedi. Lütfen tekrar deneyin.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [query, retry, user?.id]);

  const visibleProjects = filterByDifficulty(projects, difficulty)
    .filter((project) => !category || getCategoryValue(project.category) === category)
    .sort((a, b) => sort === "popular" ? b._count.likes - a._count.likes : 0);

  const selectCategory = (value: string) => {
    setCategory(value);
    document.getElementById("projeler")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <section id="kesfet" className="grid items-stretch gap-8 py-8 md:grid-cols-[1fr_1.04fr] md:gap-10 md:py-12">
        <div className="flex flex-col justify-center py-7 md:py-10">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#985961]">El emeğine yer aç</p>
          <h1 className="max-w-xl font-serif text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Ellerimizle <span className="italic text-primary-hover">güzelleşen</span> bir dünya.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-foreground/80">
            El emeği projeleri keşfet, yeni beceriler öğren ve kendi yaratıcılığını paylaş. Her üretimin bir hikâyesi var.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#projeler" className="inline-flex items-center gap-3 bg-foreground px-6 py-3.5 text-sm font-medium text-surface transition-colors hover:bg-[#56343a]">Projeleri Keşfet <ArrowRight size={16} aria-hidden="true" /></a>
            <Link href="/projects/new" className="border-b border-foreground py-2 text-sm font-medium hover:text-primary-hover">Sen de Üretmeye Başla</Link>
          </div>
          <p className="mt-10 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-foreground/65"><ArrowDown size={14} aria-hidden="true" /> Birlikte üretmek güzel</p>
        </div>
        <div className="relative min-h-[320px] overflow-hidden bg-blush sm:min-h-[420px]">
          <Image src="/images/pottery-studio.jpg" alt="Atölyesinde çömlek üreten bir usta" fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          <div className="absolute bottom-5 left-5 bg-surface/95 px-5 py-4">
            <p className="font-serif text-xl">Her parça bir hikâye.</p>
            <p className="mt-1 text-xs tracking-wide">İlham, emek ve paylaşım.</p>
          </div>
        </div>
      </section>

      <section id="projeler" className="scroll-mt-6 border-t border-border py-12 sm:py-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#985961]">Topluluktan ilham</p>
            <h2 className="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Sevgiyle Üretildi</h2>
            <p className="mt-3 text-sm text-foreground/80">Yaratıcı topluluğumuzdan ilham veren projeleri keşfet.</p>
          </div>
          <form id="proje-ara" className="flex w-full max-w-sm border-b border-foreground" onSubmit={(event) => { event.preventDefault(); setQuery(search.trim()); }}>
            <label htmlFor="project-search" className="sr-only">Proje ara</label>
            <Search size={19} className="my-auto shrink-0" aria-hidden="true" />
            <input id="project-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Proje ara..." className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-foreground/60" />
            <button type="submit" className="px-2 text-sm font-semibold hover:text-primary-hover">Ara</button>
          </form>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-2" aria-label="Kategori filtreleri">
          {[{ value: "", label: "Tümü" }, ...CATEGORIES].map((item) => (
            <button key={item.value} type="button" onClick={() => setCategory(item.value)} aria-pressed={category === item.value} className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors ${category === item.value ? "border-primary bg-primary text-[#4c292f]" : "border-border bg-surface hover:bg-blush"}`}>
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Zorluk filtreleri">
          {[{ value: "", label: "Tüm zorluklar" }, ...DIFFICULTY_OPTIONS].map((item) => (
            <button key={item.value} type="button" onClick={() => setDifficulty(item.value)} aria-pressed={difficulty === item.value} className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors ${difficulty === item.value ? "border-primary bg-primary text-[#4c292f]" : "border-border bg-surface hover:bg-blush"}`}>
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-8 flex items-center justify-between border-b border-border pb-3 text-sm">
          <h3 className="font-medium">Projeleri keşfet</h3>
          <label className="flex items-center gap-2">
            <span className="text-foreground/70">Sırala:</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="bg-transparent font-medium">
              <option value="recent">En yeni</option>
              <option value="popular">En çok beğenilen</option>
            </select>
          </label>
        </div>
        {loading || (loadedFor !== (user?.id ?? null) && !error) ? (
          <p className="py-12 text-foreground/70" role="status">Projeler yükleniyor...</p>
        ) : error ? (
          <div className="py-12" role="alert"><p>{error}</p><Button className="mt-4" onClick={() => setRetry((value) => value + 1)}>Tekrar Dene</Button></div>
        ) : visibleProjects.length ? (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
        ) : (
          <div className="mt-7 border border-dashed border-border bg-blush/40 p-8 text-center">
            <p>{category || query || difficulty ? "Aramana uygun proje bulunamadı." : "Henüz bir proje paylaşılmamış."}</p>
            {(category || query || difficulty) && (
              <button type="button" className="mt-3 text-sm font-semibold underline" onClick={() => { setCategory(""); setDifficulty(""); setSearch(""); setQuery(""); }}>
                Filtreleri temizle
              </button>
            )}
            {!category && !query && !difficulty && <Link href="/projects/new" className="mt-3 inline-block text-sm font-semibold underline">İlk projeyi sen paylaş</Link>}
          </div>
        )}
        {!loading && !error && !category && !query && !difficulty && projects.length === 0 && (
          <div className="mt-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#985961]">İlham panosu · Örnek içerik</p>
            <p className="mt-2 text-sm text-foreground/80">Topluluk projeleri gelene kadar, üretmeye başlamak için birkaç fikir.</p>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              {inspiration.map((item) => (
                <article key={item.title}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-blush"><Image src={item.image} alt={item.alt} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" /></div>
                  <h3 className="mt-4 font-serif text-2xl">{item.title}</h3>
                  <p className="mt-1 text-sm text-foreground/75">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <section id="kategoriler" className="scroll-mt-6 border-t border-border py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#985961]">Yeni bir şey dene</p><h2 className="mt-3 font-serif text-4xl sm:text-5xl">İlhamını Bul</h2></div>
          <p className="max-w-xs text-sm leading-6 text-foreground/75">Sevdiğin malzemeyi seç, kendi ellerinle neler yapabileceğini keşfet.</p>
        </div>
        <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((item, index) => (
            <button key={item.value} onClick={() => selectCategory(item.value)} className="group flex min-h-28 items-center gap-4 bg-surface p-5 text-left transition-colors hover:bg-blush">
              <span className="text-xs text-foreground/55">{String(index + 1).padStart(2, "0")}</span>
              <span className="flex-1 font-serif text-xl leading-tight">{item.label}</span>
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      <section id="topluluk" className="scroll-mt-6 bg-blush px-6 py-14 sm:px-12 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#985961]">Birlikte daha yaratıcı</p>
          <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">Yaratıcılık paylaştıkça çoğalır.</h2>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-foreground/80">Üretim sürecini paylaş, yeni teknikler öğren, fikir alışverişinde bulun ve başkalarına ilham ver.</p>
          <Link href={user ? "/projects/new" : "/register"} className="mt-7 inline-flex items-center gap-3 bg-foreground px-6 py-3.5 text-sm font-medium text-surface hover:bg-[#56343a]">{user ? "Projeni Paylaş" : "Topluluğa Katıl"} <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
      <section className="py-16 text-center sm:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#985961]">Sırada ne var?</p>
        <h2 className="mt-4 font-serif text-4xl sm:text-5xl">Bir sonraki projen seni bekliyor.</h2>
        <p className="mt-4 text-sm text-foreground/80">İlham al, öğren ve kendine özgü bir şey üret.</p>
        <a href="#projeler" className="mt-6 inline-block border-b border-foreground pb-1 text-sm font-semibold hover:text-primary-hover">ELCE&apos;yi Keşfet</a>
      </section>
    </>
  );
}
