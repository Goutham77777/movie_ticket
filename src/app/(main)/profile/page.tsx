'use client';

import { useAppContext } from '@/context/AppContext';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookingHistory } from '@/components/profile/BookingHistory';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function ProfilePage() {
  const { user, bookings, cancelLastBooking } = useAppContext();
  const { toast } = useToast();
  const avatar = user ? PlaceHolderImages.find(p => p.id === user.avatarId) : undefined;

  const handleUndoLast = () => {
    if (bookings.length > 0) {
      cancelLastBooking();
      toast({
        title: 'Booking Cancelled',
        description: 'Your last booking has been successfully undone.',
      });
    }
  };

  if (!user) {
    return null; // Or a loading/error state
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-col items-center gap-4 md:flex-row md:items-start">
        {avatar && (
          <div className="relative h-32 w-32" data-ai-hint={avatar.imageHint}>
            <Image
              src={avatar.imageUrl}
              alt="User avatar"
              fill
              className="rounded-full border-4 border-primary object-cover"
            />
          </div>
        )}
        <div className="text-center md:text-left">
          <h1 className="font-headline text-4xl font-bold capitalize">{user.name}</h1>
          <p className="text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <Card className="mt-12">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-headline text-2xl">
            Booking History
          </CardTitle>
          <Button
            variant="outline"
            onClick={handleUndoLast}
            disabled={bookings.length === 0}
          >
            Cancel Last Booking
          </Button>
        </CardHeader>
        <CardContent>
          <BookingHistory />
        </CardContent>
      </Card>
    </div>
  );
}
