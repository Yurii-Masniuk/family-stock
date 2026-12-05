
import { globalServer } from "@/shared/services/server-config";
import { ApiErrorResponse } from "@/types/families";
import { AxiosError } from "axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export const GET = async () => {
    try {
        const cookieStore = await cookies();
        const res = await globalServer.get('/families', {
            headers: {
                Cookie: cookieStore.toString(),
            },
        });
        return NextResponse.json(res.data);
    } catch (error) {
        const err = error as AxiosError<{ message: string }>;
        return NextResponse.json(
            { error: err.response?.data.message || err.message  || "Не вдалося завантажити дані родини", },
            { status: err.response?.status || 500 },
        );
    };
};

export const POST = async (req: NextRequest) => {
    try {
        const body = await req.json();
        const cookieStore = await cookies();
        const csrfToken = req.headers.get('x-csrf-token');
        const res = await globalServer.post('/families', body, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });
        return NextResponse.json(res.data);
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message  || "Не вдалося завантажити дані родини", },
            { status: err.response?.status || 500 },
        );
    };
};
