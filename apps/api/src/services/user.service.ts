import type { NeonQueryFunction } from '@neondatabase/serverless';
import { ApiError } from '@/lib/api-error';
import { userRepo } from '@/repositories/user.repo';

type Sql = NeonQueryFunction<false, false>;

type UpdateUserInput = {
    display_name?: string;
};

const getById = async (sql: Sql, id: string) => {
    const user = await userRepo.findById(sql, id);
    if (!user) throw ApiError.notFound('user_not_found');
    return user;
};

const update = async (sql: Sql, id: string, input: UpdateUserInput) => {
    const user = await userRepo.update(sql, id, input);
    if (!user) throw ApiError.notFound('user_not_found');
    return user;
};

export const userService = { getById, update };
