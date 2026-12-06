import { globalServer } from "@/shared/services/server-config";
import { ApiErrorResponse } from "@/types/families";
import { AxiosError } from "axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

interface IdParams {
    params: Promise<{token: string}>,
};

export const POST = async (req: NextRequest, { params }: IdParams) => {
    try {
        const cookieStore = await cookies();
        const { token } = await params;
        const csrfToken = req.headers.get('x-csrf-token');
        const res = await globalServer.post(`/invitations/${token}/accept`, null, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });
        return NextResponse.json(res.data, { status: 200 });
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            { error: err.response?.data.error?.message || err.message || "Не вдалося приєднатися до родини за запрошенням", },
            { status: err.response?.status || 500 },
        );
    };
};
