export interface Employee {
    id: number;
    name: string;
    nid: string;
    phone: string;
    department: string;
    basicSalary: number;
    hasSpouse?: boolean;
    childrenCount?: number;
    spouse?: Spouse | null;
    children?: Child[];
}

export interface Spouse {
    id?: number;
    name: string;
    nid: string;
}

export interface Child {
    id?: number;
    name: string;
    dateOfBirth: string;
}

export interface AuthState {
    authenticated: boolean;
    username: string;
    role: string;
    credentials: string; // base64
}

export interface CreateEmployee {
    name: string;
    nid: string;
    phone: string;
    department: string;
    basicSalary: number;
    spouse?: Spouse | null;
    children?: Child[];
}
