import { Outlet, Link } from 'react-router-dom';

export const Layout = () => {
    return (
        <div className="flex min-h-screen flex-col">
            <header className="flex h-14 items-center border-b px-6">
                <Link to="/" className="text-lg font-semibold">
                    App
                </Link>
            </header>
            <main className="flex-1 p-6">
                <Outlet />
            </main>
        </div>
    );
};
