import { Response } from "express"

type TResponse<T> = {
    message: string;
    data?: T;
    statusCode: number;
    meta?:{
        current_page: number;
        next_page: number | null;
        prev_page: number | null;
        total_count: number;
        total_page: number;
    }
};

export const sendResponse = <T>(res: Response, 
    {message, data, statusCode, meta}: 
    TResponse<T>
)=> {
    res.status(statusCode).json({ status: "success", success: true, message, data, meta});
};