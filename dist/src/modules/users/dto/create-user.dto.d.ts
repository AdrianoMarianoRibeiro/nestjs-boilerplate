export declare enum UserRole {
    ADMIN = "ADMIN",
    OPERATOR = "OPERATOR"
}
export declare class CreateUserDto {
    name: string;
    login: string;
    password: string;
    role: UserRole;
}
