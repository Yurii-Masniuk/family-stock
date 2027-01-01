import { globalServer } from "@/shared/services/server-config";
import { ApiErrorResponse } from "@/types/families";
import { AxiosError } from "axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

interface IdParams {
    params: Promise<{familyId: string, categoryId: string}>,
};

export const GET = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { familyId, categoryId } = await params;
        const res = await globalServer.get(`/families/${familyId}/categories/${categoryId}`, {
            headers: {
                Cookie: cookieStore.toString(),
            },
        },);
        return NextResponse.json(res.data);
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося завантажити категорію продуктів", },
            { status: err.response?.status || 500 },
        );
    };
};

export const PATCH = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { familyId, categoryId } = await params;
        const body = await req.json();
        const csrfToken = req.headers.get('x-csrf-token');
        const res = await globalServer.patch(`/families/${familyId}/categories/${categoryId}`, body, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });
        return NextResponse.json(res.data);
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося оновити категорію продуктів", },
            { status: err.response?.status || 500 },
        );
    };
};

export const DELETE = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { familyId, categoryId } = await params;
        const csrfToken = req.headers.get('x-csrf-token');
        await globalServer.delete(`/families/${familyId}/categories/${categoryId}`, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });
        return new NextResponse(null, { status: 204 });
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося видалити категорію продуктів", },
            { status: err.response?.status || 500 },
        );
    };
};