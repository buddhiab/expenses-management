export interface Transaction {
    id: string;
    vendor: string;
    date: string;
    category: string;
    amount: number;
    type: 'income' | 'expense';
    icon: string;
}

export interface Budget {
    id: string;
    name: string;
    allocated: number;
    spent: number;
    category: string;
}

export interface User {
    name: string;
    plan: string;
    avatar: string;
}
