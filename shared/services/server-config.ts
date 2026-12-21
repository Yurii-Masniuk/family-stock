import axios from "axios";

// export const proxyServer = axios.create({
//     baseURL: 'http://localhost:3000/api',
//     withCredentials: true,
// });

export const globalServer = axios.create({
    baseURL: 'https://narfbieeh8.execute-api.eu-central-1.amazonaws.com/api',
});

export const proxyServer = axios.create({
    baseURL: `${process.env.NEXT_PUBLIC_API_ORIGIN}/api`,
    withCredentials: true,
});