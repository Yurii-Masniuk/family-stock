// import { globalServer } from "@/shared/services/server-config";
// import { ApiErrorResponse } from "@/types/families";
// import { AxiosError } from "axios";
// import { cookies } from "next/headers";
// import { NextRequest, NextResponse } from "next/server";

// export const POST = async (req: NextRequest) => {
//     try {
//         const body = await req.json();
//         const cookieStore = await cookies();
//         const requestWith = req.headers.get('X-Requested-With');
//         const res = await globalServer.post('/auth/google', body, {
//             headers: {
//                 Cookie: cookieStore.toString(),
//                 ...(requestWith ? { "X-Requested-With": requestWith } : {}),
//             },
//         });
//         return NextResponse.json(res.data);
//     } catch (error) {
//         const err = error as AxiosError<ApiErrorResponse>;
//         return NextResponse.json(
//             { error: err.response?.data.error?.message || err.message  || "Не вдалося отримати дані користувача", },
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
        const body = await req.json();
        const cookieStore = await cookies();
        const requestWith = req.headers.get("X-Requested-With") || "we-do-web";
        const origin = req.headers.get("origin");

        const res = await globalServer.post("/auth/google", body, {
            headers: {
                Cookie: cookieStore.toString(),
                "X-Requested-With": requestWith,
                ...(origin ? { Origin: origin } : {}),
            },
        });

        const response = NextResponse.json(res.data, { status: res.status });
        const setCookie = res.headers["set-cookie"];
        if (setCookie) {
            setCookie.forEach((cookie) => {
                response.headers.append("Set-Cookie", cookie);
            });
        }

        return response;
    } catch (error) {
        const err = error as AxiosError<ApiErrorResponse>;

        console.error("AUTH GOOGLE ERROR:", {
            status: err.response?.status,
            data: err.response?.data,
            message: err.message,
        });
        
        return NextResponse.json(
            {
                error:
                    err.response?.data?.error?.message ||
                    err.message ||
                    "Не вдалося авторизуватися через Google",
            },
            { status: err.response?.status || 500 }
        );
    }
};