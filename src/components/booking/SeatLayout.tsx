'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAppContext } from '@/context/AppContext';
import type { Booking, Movie, Seat } from '@/lib/types';
import { cn } from '@/lib/utils';
import { SegmentTree } from '@/lib/data-structures/segment-tree';
import { Badge } from '@/components/ui/badge';
import { Ticket } from '@/components/booking/Ticket';

interface SeatLayoutProps {
  movie: Movie;
}

const ROWS = 10;
const COLS = 10;

function generateSeats(): Seat[] {
  const seats: Seat[] = [];
  const rowChars = 'ABCDEFGHIJ'.split('');
  for (let i = 0; i < ROWS; i++) {
    for (let j = 1; j <= COLS; j++) {
      seats.push({
        id: `${rowChars[i]}${j}`,
        row: rowChars[i],
        number: j,
      });
    }
  }
  return seats;
}

const allSeats = generateSeats();

export function SeatLayout({ movie }: SeatLayoutProps) {
  const { toast } = useToast();
  const { bookedSeats, addBooking } = useAppContext();
  const [selectedSeats, setSelectedSeats] = useState<Set<string>>(new Set());
  const [lastBooking, setLastBooking] = useState<Booking | null>(null);

  const movieBookedSeats = useMemo(
    () => bookedSeats.get(movie.id) || new Set<string>(),
    [bookedSeats, movie.id]
  );
  
  const seatStatusTree = useMemo(() => {
    const tree = new SegmentTree(ROWS * COLS);
    for (let i = 0; i < allSeats.length; i++) {
        if (movieBookedSeats.has(allSeats[i].id)) {
            tree.update(i, 1); // 1 for booked
        }
    }
    return tree;
  }, [movieBookedSeats]);


  const handleSeatClick = (seatId: string, seatIndex: number) => {
    if (seatStatusTree.isBooked(seatIndex)) return;

    const newSelectedSeats = new Set(selectedSeats);
    if (newSelectedSeats.has(seatId)) {
      newSelectedSeats.delete(seatId);
    } else {
      newSelectedSeats.add(seatId);
    }
    setSelectedSeats(newSelectedSeats);
    setLastBooking(null); // Hide ticket when seat selection changes
  };

  const handleBooking = () => {
    if (selectedSeats.size === 0) {
      toast({
        title: 'No seats selected',
        description: 'Please select one or more seats to book.',
        variant: 'destructive',
      });
      return;
    }

    const seatIds = Array.from(selectedSeats);
    const totalPrice = seatIds.length * movie.price;
    addBooking(movie.id, movie.title, seatIds, totalPrice);

    const bookingDetails: Booking = {
      id: `booking_${Date.now()}`,
      movieId: movie.id,
      movieTitle: movie.title,
      seats: seatIds,
      bookingTime: new Date().toISOString(),
      totalPrice: totalPrice,
    };
    setLastBooking(bookingDetails);

    toast({
      title: 'Booking Successful!',
      description: `You've booked ${seatIds.length} seat(s) for ${movie.title}.`,
    });
    setSelectedSeats(new Set());
  };

  const getSeatStatus = (seatId: string, seatIndex: number): 'available' | 'booked' | 'selected' => {
    if (selectedSeats.has(seatId)) return 'selected';
    if (seatStatusTree.isBooked(seatIndex)) return 'booked';
    return 'available';
  }

  const totalCost = selectedSeats.size * movie.price;

  return (
    <div className="flex flex-col items-center">
      {lastBooking ? (
        <Ticket booking={lastBooking} movie={movie} />
      ) : (
        <>
          <div className="mb-4 w-full rounded-lg bg-secondary p-4">
            <div className="mx-auto h-2 w-3/4 rounded-full bg-foreground/50" />
            <p className="mt-2 text-center text-sm text-muted-foreground">Screen</p>
          </div>

          <div className="grid grid-cols-10 gap-2">
            {allSeats.map((seat, index) => {
              const status = getSeatStatus(seat.id, index);
              return (
                <button
                  key={seat.id}
                  onClick={() => handleSeatClick(seat.id, index)}
                  disabled={status === 'booked'}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded text-xs font-bold transition-all duration-200 sm:h-10 sm:w-10',
                    status === 'available' && 'bg-green-500/20 text-green-300 hover:bg-green-500/40',
                    status === 'booked' && 'cursor-not-allowed bg-red-500/30 text-red-400',
                    status === 'selected' && 'bg-accent text-accent-foreground scale-110 shadow-lg shadow-accent/30 ring-2 ring-accent'
                  )}
                >
                  {seat.number}
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><div className="h-4 w-4 rounded bg-green-500/20"/>Available</div>
            <div className="flex items-center gap-2"><div className="h-4 w-4 rounded bg-accent"/>Selected</div>
            <div className="flex items-center gap-2"><div className="h-4 w-4 rounded bg-red-500/30"/>Booked</div>
          </div>
          
          <div className="mt-8 w-full max-w-md rounded-lg border border-border bg-card/50 p-4">
              <h3 className="font-headline text-lg">Your Selection</h3>
              {selectedSeats.size > 0 ? (
                <>
                  <div className="mt-2 flex flex-wrap gap-2">
                      {Array.from(selectedSeats).map(seatId => (
                          <Badge key={seatId} variant="default" className="bg-accent text-accent-foreground">{seatId}</Badge>
                      ))}
                  </div>
                  <div className="mt-4 flex justify-between font-bold">
                    <span>Total Cost:</span>
                    <span>₹{totalCost.toFixed(2)}</span>
                  </div>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">Click on available seats to select them.</p>
              )}
              <Button onClick={handleBooking} disabled={selectedSeats.size === 0} className="mt-4 w-full">
                Confirm Booking for ₹{totalCost.toFixed(2)}
              </Button>
          </div>
        </>
      )}
    </div>
  );
}
