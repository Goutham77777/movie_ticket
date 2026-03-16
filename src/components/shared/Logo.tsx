import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'font-headline text-xl font-bold tracking-tighter',
        className
      )}
    >
      CineBook
    </span>
  );
}
