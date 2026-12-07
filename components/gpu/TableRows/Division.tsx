interface ComponentProps {
  title: string;
}

export default function Division({ title }: ComponentProps) {
  return (
    <div className="flex items-center justify-center bg-[#161616]/50 font-bold text-xl p-2 w-full h-[70px] sm:h-[50px]">
      {title}
    </div>
  );
}
