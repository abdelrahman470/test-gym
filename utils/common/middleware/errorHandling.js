





export class AppError extends Error {
    constructor(message,statusCode){
        super(message)
        this.cause = statusCode
        this.message = message
    }
}



