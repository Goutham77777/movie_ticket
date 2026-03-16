'use client';

import { format } from 'date-fns';
import { Armchair, Calendar, Clapperboard, Download, IndianRupee, Printer } from 'lucide-react';
import type { Booking, Movie } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface TicketProps {
  booking: Booking;
  movie: Movie;
}

export function Ticket({ booking, movie }: TicketProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-md">
      <Card className="relative overflow-hidden border-primary/50 bg-card/80 shadow-glow @container print:shadow-none print:border-none">
        <div className="absolute -right-8 -top-8 h-16 w-16 rounded-full bg-background"></div>
        <div className="absolute -bottom-8 -right-8 h-16 w-16 rounded-full bg-background"></div>
        <div className="absolute -left-8 -top-8 h-16 w-16 rounded-full bg-background"></div>
        <div className="absolute -bottom-8 -left-8 h-16 w-16 rounded-full bg-background"></div>
        
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl tracking-wider text-primary">
            Booking Confirmed
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <h3 className="font-headline text-3xl font-bold">{movie.title}</h3>
            <p className="text-muted-foreground">{movie.language}</p>
          </div>
          
          <Separator className="border-dashed" />
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <p className="font-bold text-muted-foreground">Seats</p>
              <div className="flex flex-wrap gap-2 font-mono text-lg">
                {booking.seats.map(seat => (
                  <span key={seat} className="rounded-md bg-secondary px-2 py-1">{seat}</span>
                ))}
              </div>
            </div>
            <div className="space-y-1 text-right">
              <p className="font-bold text-muted-foreground">Total Price</p>
              <p className="font-mono text-lg font-bold">₹{booking.totalPrice.toFixed(2)}</p>
            </div>
          </div>
          
           <div className="space-y-1 text-sm">
             <p className="font-bold text-muted-foreground">Date & Time</p>
             <p className="font-mono">{format(new Date(booking.bookingTime), 'dd MMMM yyyy, h:mm a')}</p>
           </div>
           
           <div className="flex justify-center pt-4">
              <svg id="barcode" className="h-16 w-48"></svg>
           </div>
           
        </CardContent>
        <CardFooter className="flex justify-center print:hidden">
            <Button onClick={handlePrint} >
              <Printer className="mr-2 h-4 w-4" />
              Print Ticket
            </Button>
        </CardFooter>
      </Card>
      {/* A simple script to generate a barcode-like svg. In a real app, use a proper library */}
      <script dangerouslySetInnerHTML={{ __html: `
        (function() {
          const svg = document.getElementById('barcode');
          if (!svg) return;
          let rects = '';
          for(let i = 0; i < 48; i++) {
            const width = Math.random() * 2 + 0.5;
            const x = i * 4;
            rects += '<rect x="' + x + '" y="0" width="' + width + '" height="100%" fill="currentColor" />';
          }
          svg.innerHTML = rects;
        })();
      `}}/>

      <style jsx global>{`
        @media print {
          body > *:not(.printable) {
            display: none;
          }
          main {
            padding: 0 !important;
          }
          .printable {
            display: block;
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
