'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { Movie } from '@/lib/types';
import { MovieCard } from './MovieCard';

interface MovieGridProps {
  movies: Movie[];
}

const languages = ['All', 'Telugu', 'Tamil', 'Malayalam', 'Hindi', 'English'];

export function MovieGrid({ movies }: MovieGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');

  const filteredMovies = movies.filter(movie => {
    const matchesLanguage =
      selectedLanguage === 'All' || movie.language === selectedLanguage;
    const matchesSearch = movie.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesLanguage && matchesSearch;
  });

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 md:flex-row">
        <Input
          placeholder="Search by title..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
        <div className="flex flex-wrap items-center gap-2">
          {languages.map(lang => (
            <Button
              key={lang}
              variant={selectedLanguage === lang ? 'default' : 'secondary'}
              onClick={() => setSelectedLanguage(lang)}
              className="rounded-full"
            >
              {lang}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {filteredMovies.map(movie => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </div>
  );
}
