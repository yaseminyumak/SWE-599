import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-blush">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div>
          <Link href="/" className="font-serif text-4xl tracking-tight">elce<span className="text-primary-hover">.</span></Link>
          <p className="mt-2 text-sm">El emeğiyle kurulan bir dünya.</p>
        </div>
        <nav aria-label="Alt menü" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <Link href="/#kesfet" className="hover:underline">Keşfet</Link>
          <Link href="/#projeler" className="hover:underline">Projeler</Link>
          <Link href="/#kategoriler" className="hover:underline">Kategoriler</Link>
          <Link href="/#topluluk" className="hover:underline">Topluluk</Link>
        </nav>
        <div className="text-xs leading-6 text-foreground/75">
          <p>Fotoğraflar: <a className="underline" href="https://unsplash.com/photos/a-potter-molds-clay-on-a-wheel-in-his-workshop-xUlNEFpNIaY">Vitaly Gariev</a>, <a className="underline" href="https://unsplash.com/photos/person-knitting-beige-garment-cqIygVsfrgM">Rebecca Grant</a>, <a className="underline" href="https://unsplash.com/photos/white-ceramic-bowl-with-dark-marbled-texture-aCzCvpzNPWQ">Danielle-Claude Bélanger</a>, <a className="underline" href="https://unsplash.com/photos/a-pile-of-wooden-spoons-sitting-on-top-of-a-table-sZlrMMgkcq8">Maria Kovalets</a>, <a className="underline" href="https://unsplash.com/photos/gray-knitted-beanie-hat-y7NBxZuL-_w">la crafter</a>, <a className="underline" href="https://unsplash.com/photos/a-crocheted-purse-sitting-next-to-a-plant-ow7iZxEsux4">Olga Bondarenko</a>, <a className="underline" href="https://unsplash.com/photos/a-macrame-macrame-hanging-from-a-wall-QnYoMpdbgT8">Maria Sime</a></p>
          <p><a className="underline" href="https://unsplash.com/license">Unsplash lisansı</a></p>
        </div>
      </div>
    </footer>
  );
}
