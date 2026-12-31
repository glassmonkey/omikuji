/**
 * おみくじの番号の欄。UUID をくじ番号に見立てて「第 … 番」と大きく見せる。
 * UUID は途中で改行せず、スマホの幅でも1行に収まる大きさにする。
 */
export default function SlipNumber({ uuid }: { uuid: string }) {
  return (
    <p className="flex items-center justify-center gap-[1vw] md:gap-4 border-b-2 border-torii py-5 whitespace-nowrap font-bold text-[clamp(0.6rem,3.3vw,1.5rem)]">
      <span className="font-mincho text-torii text-[1.3em]">第</span>
      <span className="font-mono text-gray-900">{uuid}</span>
      <span className="font-mincho text-torii text-[1.3em]">番</span>
    </p>
  );
}
