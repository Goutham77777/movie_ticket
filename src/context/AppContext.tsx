'use client';

import type { Booking, Movie } from '@/lib/types';
import { movies as seedMovies } from '@/lib/movies';
import { useRouter } from 'next/navigation';
import React, { createContext, useContext, useEffect, useState } from 'react';

type User = {
  name: string;
  email: string;
  avatarId: string;
};

type AppContextType = {
  isAuthenticated: boolean;
  user: User | null;
  movies: Movie[];
  bookings: Booking[];
  bookedSeats: Map<string, Set<string>>;
  login: (email: string) => void;
  logout: () => void;
  addMovie: (movie: Movie) => void;
  deleteMovie: (movieId: string) => void;
  addBooking: (
    movieId: string,
    movieTitle: string,
    seats: string[],
    totalPrice: number
  ) => void;
  cancelLastBooking: () => void;
  cancelSpecificBooking: (bookingId: string) => void;
  isAdmin: boolean;
  isInitialLoad: boolean;
};

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [movies, setMovies] = useState<Movie[]>(seedMovies);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookedSeats, setBookedSeats] = useState<Map<string, Set<string>>>(
    new Map()
  );
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const router = useRouter();

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const storedAuth = localStorage.getItem('cinebook_auth');
      const storedUser = localStorage.getItem('cinebook_user');
      const storedBookings = localStorage.getItem('cinebook_bookings');
      const storedBookedSeats = localStorage.getItem('cinebook_booked_seats');
      const storedMovies = localStorage.getItem('cinebook_movies');

      if (storedAuth) setIsAuthenticated(JSON.parse(storedAuth));
      if (storedUser) setUser(JSON.parse(storedUser));
      if (storedBookings) setBookings(JSON.parse(storedBookings));
      if (storedBookedSeats) {
        const parsed: [string, string[]][] = JSON.parse(storedBookedSeats);
        const reconstructedMap = new Map<string, Set<string>>();
        for (const [key, value] of parsed) {
          reconstructedMap.set(key, new Set(value));
        }
        setBookedSeats(reconstructedMap);
      }
      if (storedMovies) {
        // Merge seed movies with any user-added movies (avoid duplicates by id)
        const userMovies: Movie[] = JSON.parse(storedMovies);
        const seedIds = new Set(seedMovies.map((m) => m.id));
        const extraMovies = userMovies.filter((m) => !seedIds.has(m.id));
        setMovies([...seedMovies, ...extraMovies]);
      }
    } catch (error) {
      console.error('Failed to parse localStorage data:', error);
      localStorage.clear();
    }
    setIsInitialLoad(false);
  }, []);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    if (isInitialLoad) return;
    try {
      localStorage.setItem('cinebook_auth', JSON.stringify(isAuthenticated));
      localStorage.setItem('cinebook_user', JSON.stringify(user));
      localStorage.setItem('cinebook_bookings', JSON.stringify(bookings));
      const seatsToStore = Array.from(bookedSeats.entries()).map(
        ([key, value]) => [key, Array.from(value)]
      );
      localStorage.setItem('cinebook_booked_seats', JSON.stringify(seatsToStore));
      // Only store user-added movies (not the seed ones, to save localStorage space)
      const seedIds = new Set(seedMovies.map((m) => m.id));
      const userAddedMovies = movies.filter((m) => !seedIds.has(m.id));
      localStorage.setItem('cinebook_movies', JSON.stringify(userAddedMovies));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }, [isAuthenticated, user, movies, bookings, bookedSeats, isInitialLoad]);

  const login = (email: string) => {
    setIsAuthenticated(true);
    setUser({ name: email.split('@')[0], email, avatarId: 'avatar-1' });
    router.push('/');
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setBookings([]);
    setBookedSeats(new Map());
    router.push('/login');
  };

  const addMovie = (movie: Movie) => {
    setMovies((prev) => [...prev, movie]);
  };

  const deleteMovie = (movieId: string) => {
    // Remove the movie itself
    setMovies((prev) => prev.filter(m => m.id !== movieId));
    
    // Remove any bookings for this movie
    setBookings((prev) => prev.filter(b => b.movieId !== movieId));

    // Remove any booked seats for this movie
    setBookedSeats((prev) => {
      const newMap = new Map(prev);
      newMap.delete(movieId);
      return newMap;
    });
  };

  const addBooking = (
    movieId: string,
    movieTitle: string,
    seats: string[],
    totalPrice: number
  ) => {
    const newBooking: Booking = {
      id: `booking_${Date.now()}`,
      movieId,
      movieTitle,
      seats,
      bookingTime: new Date().toISOString(),
      totalPrice,
    };
    setBookings((prev) => [newBooking, ...prev]);

    setBookedSeats((prev) => {
      const newMap = new Map(prev);
      const movieSeats = new Set<string>(newMap.get(movieId) || []);
      seats.forEach((seat) => movieSeats.add(seat));
      newMap.set(movieId, movieSeats);
      return newMap;
    });
  };

  const cancelLastBooking = () => {
    if (bookings.length === 0) return;
    const [lastBooking, ...rest] = bookings;
    setBookings(rest);
    setBookedSeats((prev) => {
      const newMap = new Map(prev);
      const movieSeats = new Set<string>(newMap.get(lastBooking.movieId) || []);
      lastBooking.seats.forEach((seat) => movieSeats.delete(seat));
      newMap.set(lastBooking.movieId, movieSeats);
      return newMap;
    });
  };

  const cancelSpecificBooking = (bookingId: string) => {
    const bookingToCancel = bookings.find((b) => b.id === bookingId);
    if (!bookingToCancel) return;
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    setBookedSeats((prev) => {
      const newMap = new Map(prev);
      const movieSeats = new Set<string>(
        newMap.get(bookingToCancel.movieId) || []
      );
      bookingToCancel.seats.forEach((seat) => movieSeats.delete(seat));
      newMap.set(bookingToCancel.movieId, movieSeats);
      return newMap;
    });
  };

  const isAdmin = user?.email === 'gouthamnatukula777@gmail.com';

  const value: AppContextType = {
    isAuthenticated,
    user,
    movies,
    bookings,
    bookedSeats,
    login,
    logout,
    addMovie,
    deleteMovie,
    addBooking,
    cancelLastBooking,
    cancelSpecificBooking,
    isAdmin,
    isInitialLoad,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
