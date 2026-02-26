
import TopBar from "@/components/TopBar/TopBar";
import List from "@/components/List/List";

export default function Home() {
  return (
    <>
        <header>
            <TopBar/>
        </header>

        <main className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-white">
            <div className="container mx-auto px-4 py-8">
                <List/>
            </div>
        </main>
    </>
  );
}
