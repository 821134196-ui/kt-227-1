export class HttpException extends Error {
  statusCode: number;
  message: string;
  code: number | string;

  constructor(statusCode: number, message: string, code: number | string = statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
    this.code = code;
    Object.setPrototypeOf(this, HttpException.prototype);
  }
}
