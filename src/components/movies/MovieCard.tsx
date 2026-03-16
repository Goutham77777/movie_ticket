import Image from 'next/image';
import Link from 'next/link';
import { Star, Trash2 } from 'lucide-react';
import type { Movie } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface MovieCardProps {
  movie: Movie;
}

export function MovieCard({ movie }: MovieCardProps) {
  const { isAdmin, deleteMovie } = useAppContext();
  const { toast } = useToast();
  
  const poster = PlaceHolderImages.find(img => img.id === movie.posterId);
  const imageSrc = movie.imageDataUrl ?? poster?.imageUrl ?? null;

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"? This will also cancel all bookings for this movie.`)) {
      deleteMovie(id);
      toast({
        title: 'Movie Deleted',
        description: `"${title}" has been removed from the catalog.`,
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className="group overflow-hidden border-border/60 bg-card/80 transition-all duration-300 hover:border-primary/50 hover:shadow-glow">
      <CardHeader className="p-0">
        <div className="relative aspect-[2/3] w-full" data-ai-hint={poster?.imageHint ?? movie.title}>
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={movie.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              unoptimized={!!movie.imageDataUrl}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-secondary">
              <span className="px-4 text-center text-sm font-semibold text-muted-foreground">
                {movie.title}
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="mb-2 line-clamp-1 font-headline text-lg">
          {movie.title}
        </CardTitle>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <Badge variant="outline">{movie.language}</Badge>
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-primary text-primary" />
            <span>{movie.rating.toFixed(1)}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2 p-4 pt-0">
        <Button asChild className="w-full">
          <Link href={`/book/${movie.id}`}>Book Now</Link>
        </Button>
        {isAdmin && (
          <Button
            variant="destructive"
            size="icon"
            onClick={() => handleDelete(movie.id, movie.title)}
            title="Delete Movie"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
