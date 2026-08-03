import { User } from '../../models/user.model';
import { NotFoundError } from '../../common/errors/app.error';

export class UserService {
  static async getProfile(userId: string) {
    const user = await User.findById(userId);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user.toJSON();
  }

  static async updateProfile(userId: string, data: { firstName?: string; lastName?: string }) {
    const user = await User.findByIdAndUpdate(userId, { $set: data }, { new: true });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user.toJSON();
  }
}
