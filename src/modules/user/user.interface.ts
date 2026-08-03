export interface IUserProfileResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUpdateUserProfileInput {
  firstName?: string;
  lastName?: string;
}
