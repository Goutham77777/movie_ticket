'use client';

import { useParams } from 'next/navigation';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { SeatLayout } from '@/components/booking/SeatLayout';
import { Badge } from '@/components/ui/badge';
import { Star, Printer } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';

export default function BookingPage() {
  const params = useParams();
  const { movies, isInitialLoad } = useAppContext();
  const movieId = params.id as string;
  const movie = movies.find(m => m.id === movieId);
  
  const poster = movie ? PlaceHolderImages.find(p => p.id === movie.posterId) : undefined;
  const imageSrc = movie?.imageDataUrl ?? poster?.imageUrl ?? null;

  if (isInitialLoad && !movie) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="container mx-auto px-4 py-8 text-center text-xl font-medium">
        Movie not found.
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="md:col-span-1">
          <div className="sticky top-20">
            {imageSrc && (
              <div className="relative aspect-[2/3] w-full" data-ai-hint={poster?.imageHint}>
                <Image
                  src={imageSrc}
                  alt={movie.title}
                  fill
                  unoptimized={!!movie.imageDataUrl}
                  className="rounded-xl object-cover"
                />
              </div>
            )}
            <h1 className="mt-4 font-headline text-3xl font-bold">
              {movie.title}
            </h1>
            <div className="mt-2 flex items-center justify-between">
              <Badge variant="secondary">{movie.language}</Badge>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-primary text-primary" />
                <span>{movie.rating.toFixed(1)}</span>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              className="mt-6 w-full gap-2 border-primary/20 hover:bg-primary/10 hover:text-primary"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" />
              Print / Save Movie Details
            </Button>
          </div>
        </div>
        <div className="md:col-span-2">
          <SeatLayout movie={movie} />
        </div>
      </div>
    </div>
  );
}
