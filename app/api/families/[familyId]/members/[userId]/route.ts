import { globalServer } from "@/shared/services/server-config";
import { ApiErrorResponse } from "@/types/families";
import { AxiosError } from "axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

interface MemberRouteParams {
  params: Promise<{ familyId: string; userId: string }>;
}

export const DELETE = async (req: NextRequest, { params }: MemberRouteParams) => {
    try {
        const cookieStore = await cookies();
        const { familyId, userId } = await params;
        const csrfToken = req.headers.get("x-csrf-token");

        await globalServer.delete(`/families/${familyId}/members/${userId}`, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            {
                error:
                    err.response?.data?.error?.message ||
                    err.message ||
                    "Не вдалося видалити учасника з родини",
            },
            { status: err.response?.status || 500 }
        );
    };
};