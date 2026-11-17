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
          <p>Örnek projeler: <a className="underline" href="https://unsplash.com/photos/a-person-is-working-on-a-piece-of-jewelry-FzwMt5YY38A">Kelly Sikkema</a>, <a className="underline" href="https://unsplash.com/photos/assorted-color-beads-photograph-meIntAXztBw">Lisa Woakes</a>, <a className="underline" href="https://unsplash.com/photos/person-making-beeswax-candles-by-hand-kEnDzPxZTeM">Raymond Petrik</a>, <a className="underline" href="https://unsplash.com/photos/a-large-amount-of-colorful-origami-cranes-e4QuXaOvnp4">Jason Leung</a>, <a className="underline" href="https://unsplash.com/photos/colorful-patchwork-quilt-with-various-fabric-patterns-QzHCqAE0Y3o">Smithsonian</a>, <a className="underline" href="https://unsplash.com/photos/woman-sewing-fabric-on-a-sewing-machine-cYfVhWSMHpw">Sergio Aguirre</a></p>
          <p>Diğer örnekler: <a className="underline" href="https://unsplash.com/photos/a-pink-and-white-crocheted-blanket-on-a-table-nj4HltFfuQc">Ashlee Marie</a>, <a className="underline" href="https://unsplash.com/photos/embroidery-hoop-with-a-floral-bouquet-design-1xP0ggIdRLk">Trương Tuyết Ly</a>, <a className="underline" href="https://unsplash.com/photos/blue-beaded-necklace-resting-on-a-stone-vRIyA3hty7U">Valentin</a>, <a className="underline" href="https://unsplash.com/photos/a-bar-of-soap-sitting-on-top-of-a-table-oZmtyD93I7g">Clara Farràs</a>, <a className="underline" href="https://unsplash.com/photos/three-potted-plants-hang-in-macrame-holders-JBUceVGWdyo">Kristina Bekher</a>, <a className="underline" href="https://unsplash.com/photos/stained-glass-floral-window-panel-XZx4k3p2sH8">Naturalist Boat</a>, <a className="underline" href="https://unsplash.com/photos/a-person-making-a-vase-on-a-potters-wheel-Vr1bv77caRs">Ivan Pergasi</a>, <a className="underline" href="https://unsplash.com/photos/a-watercolor-painting-with-a-brush-on-a-piece-of-paper-m52KRYJ6fLE">Katie Goertzen</a>, <a className="underline" href="https://unsplash.com/photos/wooden-bird-wind-spinner-yfGDp8NORt0">Dariia Lemesheva</a>, <a className="underline" href="https://unsplash.com/photos/clay-cup-of-black-coffee-on-table-8TzykU_LyeI">Alvaro Montoro</a></p>
          <p><a className="underline" href="https://unsplash.com/license">Unsplash lisansı</a></p>
        </div>
      </div>
    </footer>
  );
}
