import { globalServer } from "@/shared/services/server-config";
import { ApiErrorResponse } from "@/types/families";
import { AxiosError } from "axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

interface IdParams {
    params: Promise<{token: string}>,
};

export const GET = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { token } = await params;
        const res = await globalServer.get(`/invitations/${token}`, {
            headers: {
                Cookie: cookieStore.toString(),
            },
        },);
        return NextResponse.json(res.data);
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Запрошення не знайдено або термін його дії вичерпано", },
            { status: err.response?.status || 500 },
        );
    };
};