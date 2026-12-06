import { globalServer } from "@/shared/services/server-config";
import { ApiErrorResponse } from "@/types/families";
import { AxiosError } from "axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

interface IdParams {
    params: Promise<{familyId: string}>,
};

export const POST = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { familyId } = await params;
        const body = await req.json();
        const csrfToken = req.headers.get('x-csrf-token');
        const res = await globalServer.post(`/families/${familyId}/invitation`, body, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });
        return NextResponse.json(res.data, { status: 201 });
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося створити посилання-запрошення", },
            { status: err.response?.status || 500 },
        );
    };
};

export const DELETE = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { familyId } = await params;
        const csrfToken = req.headers.get('x-csrf-token');
        await globalServer.delete(`/families/${familyId}/invitation`, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });
        return new NextResponse(null, { status: 204 });
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося скасувати запрошення", },
            { status: err.response?.status || 500 },
        );
    };
};