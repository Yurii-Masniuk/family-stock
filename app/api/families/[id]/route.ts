import { globalServer } from "@/shared/services/server-config";
import { ApiErrorResponse } from "@/types/families";
import { AxiosError } from "axios";
import { cookies } from "next/headers"
import { NextRequest, NextResponse } from "next/server"

interface IdParams {
    params: Promise<{id: string}>,
};

export const GET = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { id } = await params;
        const res = await globalServer.get(`/families/${id}`, {
            headers: {
                Cookie: cookieStore.toString(),
            },
        },);
        return NextResponse.json(res.data);
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося завантажити дані родини", },
            { status: err.response?.status || 500 },
        );
    };
};

export const PATCH = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { id } = await params;
        const body = await req.json();
        const csrfToken = req.headers.get('x-csrf-token');
        const res = await globalServer.patch(`/families/${id}`, body, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });
        return NextResponse.json(res.data);
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося завантажити дані родини", },
            { status: err.response?.status || 500 },
        );
    };
};

export const DELETE = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { id } = await params;
        const csrfToken = req.headers.get('x-csrf-token');
        const res = await globalServer.delete(`/families/${id}`, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });
        return NextResponse.json(null, { status: 204 });
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося видалити родину", },
            { status: err.response?.status || 500 },
        );
    };
};