export const sampleCards = [
  {
    id: '1',
    question: 'What is the time complexity of binary search?',
    answer: 'O(log n). The search range halves on every step, and the array must be sorted.',
  },
  {
    id: '2',
    question: 'What is the difference between a stack and a queue?',
    answer: 'A stack is LIFO (last in, first out). A queue is FIFO (first in, first out).',
  },
  {
    id: '3',
    question: 'What is a hash collision, and how can it be resolved?',
    answer:
      'Two different keys map to the same index in the hash table. Resolve it with chaining (a linked list per bucket) or open addressing (probe for the next free slot).',
  },
  {
    id: '4',
    question: 'Define a singly linked list.',
    answer: 'A chain of nodes where each node holds data and a pointer to the next node.',
  },
  {
    id: '5',
    question: 'Which data structure does DFS use?',
    answer: 'A stack, either explicit or the call stack through recursion.',
  },
  {
    id: '6',
    question: 'What is the worst-case time complexity of quicksort?',
    answer: 'O(n²), which happens when the pivots are badly chosen, for example on an already sorted array.',
  },
];