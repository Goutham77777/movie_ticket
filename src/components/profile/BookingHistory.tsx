'use client';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Clapperboard, Calendar, Armchair, IndianRupee } from 'lucide-react';
import { format } from 'date-fns';

export function BookingHistory() {
  const { bookings, cancelSpecificBooking } = useAppContext();
  const { toast } = useToast();

  const handleCancel = (bookingId: string) => {
    cancelSpecificBooking(bookingId);
    toast({
      title: 'Booking Cancelled',
      description: 'The selected booking has been cancelled.',
    });
  };

  if (bookings.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-lg border-2 border-dashed border-border bg-card/50">
        <p className="text-muted-foreground">You have no booking history.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map(booking => (
        <div
          key={booking.id}
          className="flex flex-col gap-4 rounded-lg border p-4 transition-colors hover:bg-secondary/50 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-headline text-lg font-semibold">
              <Clapperboard className="h-5 w-5 text-primary" />
              {booking.movieTitle}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Armchair className="h-4 w-4" />
                <span>{booking.seats.join(', ')}</span>
              </div>
              <div className="flex items-center gap-2">
                <IndianRupee className="h-4 w-4" />
                <span>
                  {booking.totalPrice ? booking.totalPrice.toFixed(2) : '0.00'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                  {format(new Date(booking.bookingTime), 'PPp')}
                </span>
              </div>
            </div>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleCancel(booking.id)}
          >
            Cancel
          </Button>
        </div>
      ))}
    </div>
  );
}
