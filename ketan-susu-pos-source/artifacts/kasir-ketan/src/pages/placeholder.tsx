import { Layout } from "@/components/Layout";
import { Hammer } from "lucide-react";

export default function Placeholder({ title }: { title: string }) {
  return (
    <Layout>
      <div className="bg-primary text-white p-4 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl font-bold text-accent">{title}</h1>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6 text-primary">
          <Hammer size={32} />
        </div>
        <h2 className="text-xl font-bold text-primary mb-2">Segera Hadir</h2>
        <p className="text-muted-foreground font-medium">Fitur {title} akan hadir di pembaruan berikutnya.</p>
      </div>
    </Layout>
  );
}
