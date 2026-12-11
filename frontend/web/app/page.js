import Hero from "../components/Hero";

export const revalidate = 60;

export default function HomePage() {
  return (
    <main>
      <Hero />
    </main>
  );
}