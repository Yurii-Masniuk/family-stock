import { globalServer } from "@/shared/services/server-config";
import { ApiErrorResponse } from "@/types/families";
import { AxiosError } from "axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

interface IdParams {
    params: Promise<{familyId: string}>,
};

export const GET = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { familyId } = await params;
        const queryParams = Object.fromEntries(req.nextUrl.searchParams.entries());

        const res = await globalServer.get(`/families/${familyId}/categories`, {
            params: queryParams,
            headers: {
                Cookie: cookieStore.toString(),
            },
        },);

        return NextResponse.json(res.data);
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося отримати категорії продуктів", },
            { status: err.response?.status || 500 },
        );
    };
};

export const POST = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { familyId } = await params;
        const body = await req.json();
        const csrfToken = req.headers.get('x-csrf-token');
        const res = await globalServer.post(`/families/${familyId}/categories`, body, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });
        return NextResponse.json(res.data, { status: 201 });
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося створити нову категорію продуктів", },
            { status: err.response?.status || 500 },
        );
    };
};