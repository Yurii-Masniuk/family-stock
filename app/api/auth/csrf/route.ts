import { globalServer } from "@/shared/services/server-config";
import { ApiErrorResponse } from "@/types/families";
import { AxiosError } from "axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (req: NextRequest) => {
    try {
        const cookieStore = await cookies();
        const csrfToken = req.headers.get('x-csrf-token');
        const res = await globalServer.get('/auth/csrf', {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });
        return NextResponse.json(res.data);
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося отримати токен користувача", },
            { status: err.response?.status || 500 },
        );
    };
};