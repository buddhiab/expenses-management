import Sidebar from './Sidebar';
import Header from './Header';

import { ReactNode } from 'react';

export default function Layout({ children }: { children: ReactNode }) {
    return (
        <div className="flex h-screen overflow-hidden bg-background-dark text-white font-display">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-y-auto">
                <Header />
                <main className="w-full h-full min-h-screen">
                    {children}
                </main>
            </div>
        </div>
    );
}
