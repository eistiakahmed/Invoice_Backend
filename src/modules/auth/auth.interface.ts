export interface IJwtPayload {
  id: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface IAuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive?: boolean;
}

export interface IAuthResponse {
  user: IAuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface ITokenPair {
  accessToken: string;
  refreshToken: string;
}
