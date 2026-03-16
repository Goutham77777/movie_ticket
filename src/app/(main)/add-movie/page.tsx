'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';
import type { Movie } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ImagePlus, UploadCloud, Clapperboard, Zap, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { getMovieRating } from '@/app/actions/ai-rating';

const LANGUAGES = ['Telugu', 'Tamil', 'Malayalam', 'Hindi', 'English'] as const;

export default function AddMoviePage() {
  const { addMovie, isAdmin } = useAppContext();
  const { toast } = useToast();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [rating, setRating] = useState('0.0');
  const [language, setLanguage] = useState<typeof LANGUAGES[number] | ''>('');
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isFetchingRating, setIsFetchingRating] = useState(false);
  const [aiJustification, setAiJustification] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // If user is not admin, redirect away
    if (isAdmin === false) {
      router.replace('/');
      toast({
        title: 'Unauthorized',
        description: 'Only admins can add movies.',
        variant: 'destructive',
      });
    }
  }, [isAdmin, router, toast]);

  if (!isAdmin) return null;

  const handleFetchRating = async () => {
    if (!title.trim()) {
      setErrors(prev => ({ ...prev, title: 'Enter a movie title first to fetch a rating.' }));
      return;
    }
    
    setIsFetchingRating(true);
    setAiJustification('');
    setErrors(prev => {
      const { title: _, ...rest } = prev;
      return rest;
    });

    try {
      const result = await getMovieRating(title.trim());
      if (result.error) {
        toast({
          title: 'AI Fetch Error',
          description: result.error,
          variant: 'destructive',
        });
      } else {
        setRating(result.rating.toFixed(1));
        if (result.justification) {
          setAiJustification(result.justification);
        }
        toast({
          title: 'Rating Fetched!',
          description: `AI suggested a rating of ${result.rating.toFixed(1)} for "${title}".`,
        });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to connect to AI service.', variant: 'destructive' });
    } finally {
      setIsFetchingRating(false);
    }
  };

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid file', description: 'Please upload an image file.', variant: 'destructive' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Please upload an image smaller than 5 MB.', variant: 'destructive' });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageDataUrl(e.target?.result as string);
      setImageFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Movie name is required.';
    if (!price || isNaN(Number(price)) || Number(price) <= 0)
      newErrors.price = 'Enter a valid ticket price.';
    if (!language) newErrors.language = 'Please select a language.';
    if (!imageDataUrl) newErrors.image = 'Please upload a movie poster image.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const newMovie: Movie = {
      id: `movie_${Date.now()}`,
      title: title.trim(),
      posterId: '',
      imageDataUrl: imageDataUrl!,
      language: language as typeof LANGUAGES[number],
      rating: Number(rating),
      price: Number(price),
    };

    addMovie(newMovie);
    toast({ title: '🎬 Movie Added!', description: `"${newMovie.title}" is now live in the catalog.` });
    router.push('/');
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 flex items-center gap-3">
        <Clapperboard className="h-8 w-8 text-primary" />
        <div>
          <h1 className="font-headline text-3xl font-bold">Add New Movie</h1>
          <p className="text-sm text-muted-foreground">Fill in the details to add a movie to the catalog.</p>
        </div>
      </div>

      <Card className="border-border/60 bg-card/80">
        <CardHeader>
          <CardTitle className="font-headline text-xl">Movie Details</CardTitle>
          <CardDescription>All fields are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Movie Name & AI Fetch */}
            <div className="space-y-2">
              <Label htmlFor="title">Movie Name</Label>
              <div className="flex gap-2">
                <Input
                  id="title"
                  placeholder="e.g. Pushpa 3: The Return"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={errors.title ? 'border-destructive flex-1' : 'flex-1'}
                />
                <Button 
                  type="button" 
                  variant="secondary"
                  size="icon"
                  className="h-10 w-10 shrink-0"
                  onClick={handleFetchRating}
                  disabled={isFetchingRating}
                  title="Automatically fetch rating using AI"
                >
                  {isFetchingRating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
                </Button>
              </div>
              {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
              {aiJustification && (
                <p className="text-xs text-muted-foreground bg-secondary/30 p-2 rounded italic">
                  AI: {aiJustification}
                </p>
              )}
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <Label>Movie Poster Image</Label>
              <div
                className={`relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors ${
                  isDragging
                    ? 'border-primary bg-primary/10'
                    : errors.image
                    ? 'border-destructive bg-destructive/5'
                    : 'border-border hover:border-primary/60 hover:bg-secondary/50'
                }`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                {imageDataUrl ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="relative h-48 w-32 overflow-hidden rounded-lg border border-border">
                      <Image src={imageDataUrl} alt="Preview" fill className="object-cover" unoptimized />
                    </div>
                    <p className="text-sm text-muted-foreground">{imageFileName}</p>
                    <button
                      type="button"
                      className="text-xs text-primary underline"
                      onClick={(e) => { e.stopPropagation(); setImageDataUrl(null); setImageFileName(''); }}
                    >
                      Change image
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center">
                    <ImagePlus className="h-10 w-10 text-muted-foreground" />
                    <p className="font-medium text-sm">Drag & drop or click to upload</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG, WEBP — max 5 MB</p>
                    <Button type="button" variant="outline" size="sm" className="mt-2 gap-2">
                      <UploadCloud className="h-4 w-4" /> Browse Files
                    </Button>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>
              {errors.image && <p className="text-sm text-destructive">{errors.image}</p>}
            </div>

            {/* Price, Rating and Language */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="price">Price (₹)</Label>
                <Input
                  id="price"
                  type="number"
                  min={1}
                  placeholder="250"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={errors.price ? 'border-destructive' : ''}
                />
                {errors.price && <p className="text-sm text-destructive">{errors.price}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="rating">Rating</Label>
                <Input
                  id="rating"
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Language</Label>
                <Select
                  value={language}
                  onValueChange={(val) => setLanguage(val as typeof LANGUAGES[number])}
                >
                  <SelectTrigger className={errors.language ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Language" />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((lang) => (
                      <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.language && <p className="text-sm text-destructive">{errors.language}</p>}
              </div>
            </div>

            <Button type="submit" className="w-full gap-2" size="lg">
              <Clapperboard className="h-5 w-5" />
              Add Movie to Catalog
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
