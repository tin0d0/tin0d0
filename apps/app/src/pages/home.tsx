import { useCount, useCounterActions } from '@/stores/counter';

const Home = () => {
    const count = useCount();
    const { increment, decrement } = useCounterActions();

    return (
        <div className="mx-auto max-w-md space-y-6">
            <h1 className="text-2xl font-bold">Home</h1>
            <div className="flex items-center gap-4">
                <button
                    onClick={decrement}
                    className="rounded-md bg-secondary px-4 py-2 text-secondary-foreground hover:bg-secondary/80"
                >
                    -
                </button>
                <span className="min-w-[3ch] text-center text-xl font-mono">
                    {count}
                </span>
                <button
                    onClick={increment}
                    className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
                >
                    +
                </button>
            </div>
        </div>
    );
};

export default Home;
