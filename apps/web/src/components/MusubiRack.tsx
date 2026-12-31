import { musubiImage } from "@/lib/musubi-image";

interface MusubiRackProps {
  /** 結んだ数。結んでいる途中なら、その1枚も数える */
  musubi: number;
  /** 最後の1枚を結んでいる途中か */
  isTying: boolean;
}

/**
 * おみくじ掛け。親の要素いっぱいに、背景として薄く敷く。親は `relative` にする。
 * 結んでいる途中だけ濃くして、最後の1枚を結ぶ動きを見せる。
 */
export default function MusubiRack({ musubi, isTying }: MusubiRackProps) {
  const image = musubiImage(musubi, { isTying });

  return (
    // その場で作る SVG なので、next/image の最適化は要らない
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      width={image.width}
      height={image.height}
      alt={`おみくじ掛け（${musubi}枚）`}
      className={`absolute inset-0 h-full w-full object-cover object-[70%_bottom] transition-opacity duration-300 ${
        isTying ? "opacity-100" : "opacity-70"
      }`}
    />
  );
}
