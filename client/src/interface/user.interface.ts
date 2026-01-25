export interface UserLoginPayload {
    email: string;
    password: string;
}

export interface User {
    _id?: string;
    firstName: string;
    lastName: string;
    email: string;
    token: string;
}