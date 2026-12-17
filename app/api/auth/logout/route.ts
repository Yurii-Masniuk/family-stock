// import { globalServer } from "@/shared/services/server-config";
// import { ApiErrorResponse } from "@/types/families";
// import { AxiosError } from "axios";
// import { cookies } from "next/headers";
// import { NextRequest, NextResponse } from "next/server";

// export const POST = async (req: NextRequest) => {
//     try {
//         const body = await req.json();
//         const cookieStore = await cookies();
//         const csrfToken = req.headers.get('x-csrf-token');
//         const res = await globalServer.post('/auth/logout', body, {
//             headers: {
//                 Cookie: cookieStore.toString(),
//                 ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
//             },
//         });
//         return NextResponse.json(res.data);
//     } catch (error) {
//         const err = error as AxiosError<ApiErrorResponse>;
//         return NextResponse.json(
//             { error: err.response?.data.error?.message || err.message  || "Не вдалося завантажити дані користувача", },
//             { status: err.response?.status || 500 },
//         );
//     };
// };

import { globalServer } from "@/shared/services/server-config";
import { ApiErrorResponse } from "@/types/families";
import { AxiosError } from "axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
    try {
        const cookieStore = await cookies();
        const csrfToken = req.headers.get("x-csrf-token");

        const res = await globalServer.post("/auth/logout", undefined, {
            headers: {
                Cookie: cookieStore.toString(),
                ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
            },
        });

        const response = new NextResponse(null, { status: 204 });
        const setCookie = res.headers["set-cookie"];
        if (setCookie) {
            setCookie.forEach((cookie) => {
                response.headers.append("Set-Cookie", cookie);
            });
        }

        return response;
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;
        return NextResponse.json(
            {
                error:
                    err.response?.data?.error?.message ||
                    err.message ||
                    "Не вдалося вийти з акаунту",
            },
            { status: err.response?.status || 500 }
        );
    }
};