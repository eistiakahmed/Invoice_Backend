export interface JwtPayloadUser {
  id: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayloadUser;
      business?: any;
    }
  }
}
