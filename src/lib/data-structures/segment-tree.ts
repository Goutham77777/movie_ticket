// A Segment Tree for tracking booked seats.
// Each leaf represents a seat: 0 for available, 1 for booked.
// Internal nodes store the sum of their children, representing the count of booked seats in a range.

export class SegmentTree {
  private tree: number[];
  private size: number;

  constructor(size: number) {
    this.size = size;
    // The size of the tree array is typically 4 * size for safety
    this.tree = new Array(4 * size).fill(0);
  }

  // Update the status of a seat
  // O(log n)
  update(seatIndex: number, status: 0 | 1): void {
    this.updateRecursive(0, 0, this.size - 1, seatIndex, status);
  }

  private updateRecursive(
    nodeIndex: number,
    start: number,
    end: number,
    targetIndex: number,
    value: number
  ): void {
    if (start === end) {
      this.tree[nodeIndex] = value;
      return;
    }

    const mid = Math.floor((start + end) / 2);
    const leftChild = 2 * nodeIndex + 1;
    const rightChild = 2 * nodeIndex + 2;

    if (targetIndex >= start && targetIndex <= mid) {
      this.updateRecursive(leftChild, start, mid, targetIndex, value);
    } else {
      this.updateRecursive(rightChild, mid + 1, end, targetIndex, value);
    }

    this.tree[nodeIndex] = this.tree[leftChild] + this.tree[rightChild];
  }

  // Query the number of booked seats in a range [queryStart, queryEnd]
  // O(log n)
  query(queryStart: number, queryEnd: number): number {
    return this.queryRecursive(0, 0, this.size - 1, queryStart, queryEnd);
  }

  private queryRecursive(
    nodeIndex: number,
    start: number,
    end: number,
    queryStart: number,
    queryEnd: number
  ): number {
    // No overlap
    if (start > queryEnd || end < queryStart) {
      return 0;
    }
    // Total overlap
    if (start >= queryStart && end <= queryEnd) {
      return this.tree[nodeIndex];
    }
    // Partial overlap
    const mid = Math.floor((start + end) / 2);
    const leftChild = 2 * nodeIndex + 1;
    const rightChild = 2 * nodeIndex + 2;
    const leftSum = this.queryRecursive(leftChild, start, mid, queryStart, queryEnd);
    const rightSum = this.queryRecursive(rightChild, mid + 1, end, queryStart, queryEnd);
    
    return leftSum + rightSum;
  }
  
  // Helper to check if a single seat is booked
  // O(log n)
  isBooked(seatIndex: number): boolean {
    return this.query(seatIndex, seatIndex) === 1;
  }
}
