'use client';

import { MovieGrid } from '@/components/movies/MovieGrid';
import { useAppContext } from '@/context/AppContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  const { movies } = useAppContext();

  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <section className="mb-16">
            <h1 className="mb-6 text-3xl font-headline font-bold tracking-tighter sm:text-4xl md:text-5xl">
              Trending Movies
            </h1>
            <MovieGrid movies={movies} />
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
