import { snowflake } from '@tin0d0/common/utils';
import type { NeonQueryFunction } from '@neondatabase/serverless';
import type { User, UserRole } from '@tin0d0/common/types';

type Sql = NeonQueryFunction<false, false>;

// Every SELECT enumerates columns explicitly so password_hash never
// accidentally leaks into a User payload returned to clients.

type CreateUserInput = {
    email: string;
    display_name: string;
    password_hash: string;
    role?: UserRole;
};

const findById = async (sql: Sql, id: string): Promise<User | undefined> => {
    const [user] = await sql`
        SELECT id, email, display_name, role, verified_at, suspended_until, disabled_at, deleted_at, created_at, updated_at
        FROM users WHERE id = ${id}
    `;
    return user as User | undefined;
};

const findByEmail = async (
    sql: Sql,
    email: string,
): Promise<User | undefined> => {
    const [user] = await sql`
        SELECT id, email, display_name, role, verified_at, suspended_until, disabled_at, deleted_at, created_at, updated_at
        FROM users WHERE email = ${email}
    `;
    return user as User | undefined;
};

// Only the auth flow needs the hash — every other read goes through
// findByEmail / findById which never select it. Returns User shape plus
// password_hash so the service can verify and decide whether to re-hash.
const findByEmailWithHash = async (
    sql: Sql,
    email: string,
): Promise<(User & { password_hash: string | null }) | undefined> => {
    const [row] = await sql`
        SELECT id, email, display_name, role, state, password_hash,
               created_at, updated_at
        FROM users WHERE email = ${email}
    `;
    return row as (User & { password_hash: string | null }) | undefined;
};

const create = async (sql: Sql, input: CreateUserInput): Promise<User> => {
    const id = snowflake();
    const [user] = await sql`
        INSERT INTO users (id, email, display_name, password_hash, role)
        VALUES (${id}, ${input.email}, ${input.display_name},
                ${input.password_hash}, ${input.role ?? 0})
        RETURNING id, email, display_name, role, verified_at, suspended_until, disabled_at, deleted_at, created_at, updated_at
    `;
    return user as User;
};

type UpdateUserInput = {
    display_name?: string;
};

const update = async (
    sql: Sql,
    id: string,
    input: UpdateUserInput,
): Promise<User | undefined> => {
    if (input.display_name === undefined) return findById(sql, id);
    const [user] = await sql`
        UPDATE users
        SET display_name = ${input.display_name}
        WHERE id = ${id}
        RETURNING id, email, display_name, role, verified_at, suspended_until, disabled_at, deleted_at, created_at, updated_at
    `;
    return user as User | undefined;
};

const updatePasswordHash = async (
    sql: Sql,
    id: string,
    passwordHash: string,
): Promise<void> => {
    await sql`UPDATE users SET password_hash = ${passwordHash} WHERE id = ${id}`;
};

// Derived "active" check. Verified, not soft-deleted, not user-disabled,
// not currently suspended. Mirrors the rule the docs site advertises so
// the server and the docs stay aligned.
export const isUserActive = (user: User): boolean => {
    if (!user.verified_at) return false;
    if (user.deleted_at) return false;
    if (user.disabled_at) return false;
    if (user.suspended_until && new Date(user.suspended_until) > new Date())
        return false;
    return true;
};

export const userRepo = {
    findById,
    findByEmail,
    findByEmailWithHash,
    create,
    update,
    updatePasswordHash,
};
