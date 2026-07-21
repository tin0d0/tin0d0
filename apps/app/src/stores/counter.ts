import { create } from 'zustand';

type CounterActions = {
    increment: () => void;
    decrement: () => void;
};

type CounterStore = {
    count: number;
    actions: CounterActions;
};

const useCounterStore = create<CounterStore>((set) => ({
    count: 0,
    actions: {
        increment: () => set((s) => ({ count: s.count + 1 })),
        decrement: () => set((s) => ({ count: s.count - 1 })),
    },
}));

export const useCount = () => useCounterStore((s) => s.count);
export const useCounterActions = () => useCounterStore((s) => s.actions);
